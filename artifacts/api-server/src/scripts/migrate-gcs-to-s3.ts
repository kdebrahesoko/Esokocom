/**
 * One-time, read-only-on-source copier from Replit GCS App Storage to an S3-compatible bucket.
 *
 * Safety guarantees:
 * - NEVER deletes or modifies objects in GCS.
 * - Runs in dry-run mode by default; pass --execute to actually copy objects.
 * - Skips S3 keys that already exist with the same byte size (unless --overwrite is passed).
 *
 * Usage (from Replit workspace where GCS sidecar + PUBLIC_OBJECT_SEARCH_PATHS / PRIVATE_OBJECT_DIR are set):
 *   S3_BUCKET=esoko-media S3_REGION=eu-west-1 S3_ACCESS_KEY_ID=... S3_SECRET_ACCESS_KEY=... \
 *     pnpm --filter @workspace/api-server exec tsx src/scripts/migrate-gcs-to-s3.ts --dry-run
 *
 *   S3_BUCKET=esoko-media S3_REGION=eu-west-1 S3_ACCESS_KEY_ID=... S3_SECRET_ACCESS_KEY=... \
 *     pnpm --filter @workspace/api-server exec tsx src/scripts/migrate-gcs-to-s3.ts --execute
 */

import { Storage } from "@google-cloud/storage";
import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const REPLIT_SIDECAR_ENDPOINT = "http://127.0.0.1:1106";
const GCS_ACL_METADATA_KEY = "custom:aclPolicy";
const S3_ACL_METADATA_KEY = "acl-policy";

function parseGcsPath(rawPath: string): { bucketName: string; prefix: string } {
  const clean = rawPath.trim().replace(/^\/+/, "").replace(/\/+$/, "");
  const parts = clean.split("/");
  const bucketName = parts[0];
  const prefix = parts.slice(1).join("/");
  if (!bucketName) {
    throw new Error(`Invalid GCS path "${rawPath}" — expected /<bucket>/<prefix>`);
  }
  return { bucketName, prefix };
}

function createReplitGcsClient(): Storage {
  return new Storage({
    credentials: {
      audience: "replit",
      subject_token_type: "access_token",
      token_url: `${REPLIT_SIDECAR_ENDPOINT}/token`,
      type: "external_account",
      credential_source: {
        url: `${REPLIT_SIDECAR_ENDPOINT}/credential`,
        format: { type: "json", subject_token_field_name: "access_token" },
      },
      universe_domain: "googleapis.com",
    },
    projectId: "",
  });
}

function createS3Client(): { client: S3Client; bucket: string } {
  const bucket = (process.env.S3_BUCKET ?? "").trim();
  if (!bucket) {
    throw new Error("S3_BUCKET must be set to the destination S3 bucket name.");
  }
  const region = (process.env.S3_REGION ?? process.env.AWS_REGION ?? "us-east-1").trim();
  const endpoint = (process.env.S3_ENDPOINT ?? "").trim() || undefined;
  const forcePathStyleEnv = (process.env.S3_FORCE_PATH_STYLE ?? "").trim().toLowerCase();
  const forcePathStyle =
    forcePathStyleEnv === "true" || (forcePathStyleEnv !== "false" && Boolean(endpoint));
  const accessKeyId = (process.env.S3_ACCESS_KEY_ID ?? process.env.AWS_ACCESS_KEY_ID ?? "").trim();
  const secretAccessKey = (process.env.S3_SECRET_ACCESS_KEY ?? process.env.AWS_SECRET_ACCESS_KEY ?? "").trim();

  const client = new S3Client({
    region,
    ...(endpoint ? { endpoint } : {}),
    forcePathStyle,
    ...(accessKeyId && secretAccessKey
      ? { credentials: { accessKeyId, secretAccessKey } }
      : {}),
  });
  return { client, bucket };
}

async function s3HasMatchingObject(
  client: S3Client,
  bucket: string,
  key: string,
  expectedSize: number,
  expectedAclPolicy?: string,
): Promise<boolean> {
  try {
    const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    if (Number(head.ContentLength ?? -1) !== expectedSize) return false;
    if (expectedAclPolicy !== undefined) {
      const existingAcl = head.Metadata?.[S3_ACL_METADATA_KEY];
      if (existingAcl !== expectedAclPolicy) return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const execute = args.has("--execute");
  const overwrite = args.has("--overwrite");
  const dryRun = !execute;

  const sources: Array<{ label: string; gcsPath: string; targetPrefix: string }> = [];
  const publicPaths = (process.env.PUBLIC_OBJECT_SEARCH_PATHS ?? "")
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  const s3PublicPrefix = (process.env.S3_PUBLIC_PREFIX ?? "public").replace(/^\/+|\/+$/g, "");
  const s3PrivatePrefix = (process.env.S3_PRIVATE_PREFIX ?? ".private").replace(/^\/+|\/+$/g, "");

  for (const p of publicPaths) {
    sources.push({ label: "public", gcsPath: p, targetPrefix: s3PublicPrefix });
  }
  const privateDir = (process.env.PRIVATE_OBJECT_DIR ?? "").trim();
  if (privateDir) {
    sources.push({ label: "private", gcsPath: privateDir, targetPrefix: s3PrivatePrefix });
  }
  if (sources.length === 0) {
    throw new Error("Neither PUBLIC_OBJECT_SEARCH_PATHS nor PRIVATE_OBJECT_DIR is set.");
  }

  const gcs = createReplitGcsClient();
  const { client: s3, bucket: s3Bucket } = createS3Client();

  console.log(`Mode: ${dryRun ? "DRY RUN (pass --execute to copy)" : "EXECUTE"}`);
  console.log(`Target S3 bucket: ${s3Bucket}`);

  let copied = 0;
  let skipped = 0;
  let total = 0;

  for (const src of sources) {
    const { bucketName, prefix } = parseGcsPath(src.gcsPath);
    const listPrefix = prefix ? `${prefix}/` : "";
    const [files] = await gcs.bucket(bucketName).getFiles({ prefix: listPrefix });

    for (const file of files) {
      if (file.name.endsWith("/")) continue;
      total++;
      const relative = listPrefix && file.name.startsWith(listPrefix)
        ? file.name.slice(listPrefix.length)
        : file.name;
      const targetKey = src.targetPrefix ? `${src.targetPrefix}/${relative}` : relative;
      const [meta] = await file.getMetadata();
      const size = Number(meta.size ?? 0);
      const contentType = meta.contentType || "application/octet-stream";
      const rawAcl = meta.metadata?.[GCS_ACL_METADATA_KEY];
      const aclPolicy = typeof rawAcl === "string" && rawAcl.trim() ? rawAcl : undefined;
      const aclSummary = aclPolicy ? `acl-policy=${aclPolicy}` : "no acl-policy";

      if (!overwrite && (await s3HasMatchingObject(s3, s3Bucket, targetKey, size, aclPolicy))) {
        skipped++;
        console.log(`  [SKIP] ${targetKey} (${size} bytes, ${aclSummary}, already matches)`);
        continue;
      }

      if (dryRun) {
        console.log(`  [DRY-RUN] ${bucketName}/${file.name} -> s3://${s3Bucket}/${targetKey} (${size} bytes, ${contentType}, ${aclSummary})`);
        copied++;
        continue;
      }

      const [buffer] = await file.download();
      await s3.send(
        new PutObjectCommand({
          Bucket: s3Bucket,
          Key: targetKey,
          Body: buffer,
          ContentType: contentType,
          ...(meta.cacheControl ? { CacheControl: meta.cacheControl } : {}),
          ...(aclPolicy ? { Metadata: { [S3_ACL_METADATA_KEY]: aclPolicy } } : {}),
        }),
      );
      copied++;
      console.log(`  [COPIED] ${targetKey} (${size} bytes, ${aclSummary})`);
    }
  }

  console.log(`\nDone. Total objects inspected: ${total}, ${dryRun ? "would copy" : "copied"}: ${copied}, skipped: ${skipped}.`);
}

main().catch((err) => {
  console.error("Migration error:", err instanceof Error ? err.message : err);
  process.exit(1);
});
