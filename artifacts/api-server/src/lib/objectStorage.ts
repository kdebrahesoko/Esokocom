import { randomUUID } from 'crypto';
import { Readable } from 'stream';
import { File, Storage } from '@google-cloud/storage';
import {
  CopyObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

import {
  canAccessObject,
  getObjectAclPolicy,
  ObjectAclPolicy,
  ObjectPermission,
  setObjectAclPolicy,
} from './objectAcl';

const REPLIT_SIDECAR_ENDPOINT = 'http://127.0.0.1:1106';
const S3_ACL_METADATA_KEY = 'acl-policy';

export interface S3ObjectRef {
  readonly provider: 's3';
  readonly bucket: string;
  readonly key: string;
}

export type StoredObjectRef = File | S3ObjectRef;

export function isS3ObjectRef(ref: StoredObjectRef): ref is S3ObjectRef {
  return typeof ref === 'object' && ref !== null && 'provider' in ref && ref.provider === 's3';
}

export interface S3StorageConfig {
  bucket: string;
  region: string;
  endpoint?: string;
  forcePathStyle: boolean;
  accessKeyId?: string;
  secretAccessKey?: string;
  publicPrefix: string;
  privatePrefix: string;
}

export function getS3Config(env: NodeJS.ProcessEnv = process.env): S3StorageConfig | null {
  const provider = env.STORAGE_PROVIDER?.trim().toLowerCase();
  const bucket = env.S3_BUCKET?.trim();

  if (provider === 'replit-gcs' || provider === 'gcs') {
    return null;
  }
  if (!bucket) {
    if (provider === 's3') {
      throw new Error('STORAGE_PROVIDER is set to "s3" but S3_BUCKET is not configured.');
    }
    return null;
  }

  const endpoint = env.S3_ENDPOINT?.trim() || undefined;
  const forcePathStyleEnv = env.S3_FORCE_PATH_STYLE?.trim().toLowerCase();
  const forcePathStyle =
    forcePathStyleEnv === 'true'
      ? true
      : forcePathStyleEnv === 'false'
        ? false
        : Boolean(endpoint);

  const normalizePrefix = (value: string | undefined, fallback: string) =>
    (value ?? fallback).trim().replace(/^\/+|\/+$/g, '');

  return {
    bucket,
    region: env.S3_REGION?.trim() || env.AWS_REGION?.trim() || 'us-east-1',
    endpoint,
    forcePathStyle,
    accessKeyId: env.S3_ACCESS_KEY_ID?.trim() || undefined,
    secretAccessKey: env.S3_SECRET_ACCESS_KEY?.trim() || undefined,
    publicPrefix: normalizePrefix(env.S3_PUBLIC_PREFIX, 'public'),
    privatePrefix: normalizePrefix(env.S3_PRIVATE_PREFIX, '.private'),
  };
}

export function getActiveStorageProvider(env: NodeJS.ProcessEnv = process.env): 's3' | 'replit-gcs' {
  return getS3Config(env) ? 's3' : 'replit-gcs';
}

let cachedS3Client: { cacheKey: string; client: S3Client } | null = null;

function getS3Client(config: S3StorageConfig): S3Client {
  const cacheKey = [
    config.bucket,
    config.region,
    config.endpoint ?? '',
    String(config.forcePathStyle),
    config.accessKeyId ?? '',
  ].join('|');

  if (cachedS3Client && cachedS3Client.cacheKey === cacheKey) {
    return cachedS3Client.client;
  }

  const client = new S3Client({
    region: config.region,
    endpoint: config.endpoint,
    forcePathStyle: config.forcePathStyle,
    ...(config.accessKeyId && config.secretAccessKey
      ? {
          credentials: {
            accessKeyId: config.accessKeyId,
            secretAccessKey: config.secretAccessKey,
          },
        }
      : {}),
  });

  cachedS3Client = { cacheKey, client };
  return client;
}

export const objectStorageClient = new Storage({
  credentials: {
    audience: 'replit',
    subject_token_type: 'access_token',
    token_url: `${REPLIT_SIDECAR_ENDPOINT}/token`,
    type: 'external_account',
    credential_source: {
      url: `${REPLIT_SIDECAR_ENDPOINT}/credential`,
      format: {
        type: 'json',
        subject_token_field_name: 'access_token',
      },
    },
    universe_domain: 'googleapis.com',
  },
  projectId: '',
});

export class ObjectNotFoundError extends Error {
  constructor() {
    super('Object not found');
    this.name = 'ObjectNotFoundError';
    Object.setPrototypeOf(this, ObjectNotFoundError.prototype);
  }
}

function isS3NotFoundError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { name?: string; Code?: string; $metadata?: { httpStatusCode?: number } };
  return (
    e.name === 'NotFound' ||
    e.name === 'NoSuchKey' ||
    e.Code === 'NoSuchKey' ||
    e.$metadata?.httpStatusCode === 404
  );
}

function joinKey(prefix: string, relativePath: string): string {
  const cleanRel = relativePath.replace(/^\/+/, '');
  return prefix ? `${prefix}/${cleanRel}` : cleanRel;
}

function hasPathTraversal(p: string): boolean {
  return p.split('/').some((seg) => seg === '..');
}

export class ObjectStorageService {
  private readonly customS3Client?: S3Client;
  private readonly env: NodeJS.ProcessEnv;

  constructor(options?: { s3Client?: S3Client; env?: NodeJS.ProcessEnv }) {
    this.customS3Client = options?.s3Client;
    this.env = options?.env ?? process.env;
  }

  private resolveS3(): { config: S3StorageConfig; client: S3Client } | null {
    const config = getS3Config(this.env);
    if (!config) return null;
    return { config, client: this.customS3Client ?? getS3Client(config) };
  }

  getPublicObjectSearchPaths(): Array<string> {
    const pathsStr = this.env.PUBLIC_OBJECT_SEARCH_PATHS || '';
    const paths = Array.from(
      new Set(
        pathsStr
          .split(',')
          .map((path) => path.trim())
          .filter((path) => path.length > 0),
      ),
    );
    if (paths.length === 0) {
      throw new Error(
        "PUBLIC_OBJECT_SEARCH_PATHS not set. Create a bucket in 'Object Storage' " +
          'tool and set PUBLIC_OBJECT_SEARCH_PATHS env var (comma-separated paths).',
      );
    }
    return paths;
  }

  getPrivateObjectDir(): string {
    const dir = this.env.PRIVATE_OBJECT_DIR || '';
    if (!dir) {
      throw new Error(
        "PRIVATE_OBJECT_DIR not set. Create a bucket in 'Object Storage' " +
          'tool and set PRIVATE_OBJECT_DIR env var.',
      );
    }
    return dir;
  }

  async searchPublicObject(filePath: string): Promise<StoredObjectRef | null> {
    if (hasPathTraversal(filePath)) return null;

    const s3 = this.resolveS3();
    if (s3) {
      const key = joinKey(s3.config.publicPrefix, filePath);
      try {
        await s3.client.send(
          new HeadObjectCommand({ Bucket: s3.config.bucket, Key: key }),
        );
        return { provider: 's3', bucket: s3.config.bucket, key };
      } catch (err) {
        if (isS3NotFoundError(err)) return null;
        throw err;
      }
    }

    for (const searchPath of this.getPublicObjectSearchPaths()) {
      const fullPath = `${searchPath}/${filePath}`;

      const { bucketName, objectName } = parseObjectPath(fullPath);
      const bucket = objectStorageClient.bucket(bucketName);
      const file = bucket.file(objectName);

      const [exists] = await file.exists();
      if (exists) {
        return file;
      }
    }

    return null;
  }

  async downloadObject(
    file: StoredObjectRef,
    cacheTtlSec: number = 3600,
  ): Promise<Response> {
    if (isS3ObjectRef(file)) {
      const s3 = this.resolveS3();
      if (!s3) {
        throw new Error('S3 object reference cannot be read without S3 configuration.');
      }
      let result;
      try {
        result = await s3.client.send(
          new GetObjectCommand({ Bucket: file.bucket, Key: file.key }),
        );
      } catch (err) {
        if (isS3NotFoundError(err)) throw new ObjectNotFoundError();
        throw err;
      }

      let isPublic = false;
      const aclRaw = result.Metadata?.[S3_ACL_METADATA_KEY];
      if (aclRaw) {
        try {
          const parsed = JSON.parse(aclRaw) as ObjectAclPolicy;
          isPublic = parsed.visibility === 'public';
        } catch {
          isPublic = false;
        }
      } else if (
        s3.config.publicPrefix &&
        file.key.startsWith(`${s3.config.publicPrefix}/`)
      ) {
        isPublic = true;
      }

      const headers: Record<string, string> = {
        'Content-Type': result.ContentType || 'application/octet-stream',
        'Cache-Control':
          cacheTtlSec <= 0
            ? 'private, no-store'
            : `${isPublic ? 'public' : 'private'}, max-age=${cacheTtlSec}`,
      };
      if (result.ContentLength !== undefined) {
        headers['Content-Length'] = String(result.ContentLength);
      }

      const body = result.Body;
      let webStream: ReadableStream<Uint8Array> | null = null;
      if (body && typeof (body as { transformToWebStream?: () => ReadableStream }).transformToWebStream === 'function') {
        webStream = (body as { transformToWebStream: () => ReadableStream<Uint8Array> }).transformToWebStream();
      } else if (body instanceof Readable) {
        webStream = Readable.toWeb(body) as ReadableStream<Uint8Array>;
      } else if (body instanceof Uint8Array) {
        return new Response(Buffer.from(body), { headers });
      }

      return new Response(webStream, { headers });
    }

    const [metadata] = await file.getMetadata();
    const aclPolicy = await getObjectAclPolicy(file);
    const isPublic = aclPolicy?.visibility === 'public';

    const nodeStream = file.createReadStream();
    const webStream = Readable.toWeb(nodeStream) as ReadableStream;

    const headers: Record<string, string> = {
      'Content-Type':
        (metadata.contentType as string) || 'application/octet-stream',
      'Cache-Control': `${isPublic ? 'public' : 'private'}, max-age=${cacheTtlSec}`,
    };
    if (metadata.size) {
      headers['Content-Length'] = String(metadata.size);
    }

    return new Response(webStream, { headers });
  }

  async getObjectEntityUploadURL(): Promise<string> {
    const s3 = this.resolveS3();
    if (s3) {
      const objectId = randomUUID();
      const key = joinKey(s3.config.privatePrefix, `uploads/${objectId}`);
      const command = new PutObjectCommand({
        Bucket: s3.config.bucket,
        Key: key,
      });
      return getSignedUrl(s3.client, command, { expiresIn: 900 });
    }

    const privateObjectDir = this.getPrivateObjectDir();
    if (!privateObjectDir) {
      throw new Error(
        "PRIVATE_OBJECT_DIR not set. Create a bucket in 'Object Storage' " +
          'tool and set PRIVATE_OBJECT_DIR env var.',
      );
    }

    const objectId = randomUUID();
    const fullPath = `${privateObjectDir}/uploads/${objectId}`;

    const { bucketName, objectName } = parseObjectPath(fullPath);

    return signObjectURL({
      bucketName,
      objectName,
      method: 'PUT',
      ttlSec: 900,
    });
  }

  async getObjectEntityFile(objectPath: string): Promise<StoredObjectRef> {
    if (!objectPath.startsWith('/objects/')) {
      throw new ObjectNotFoundError();
    }

    const parts = objectPath.slice(1).split('/');
    if (parts.length < 2) {
      throw new ObjectNotFoundError();
    }

    const entityId = parts.slice(1).join('/');
    if (!entityId || hasPathTraversal(entityId)) {
      throw new ObjectNotFoundError();
    }

    const s3 = this.resolveS3();
    if (s3) {
      const key = joinKey(s3.config.privatePrefix, entityId);
      try {
        await s3.client.send(
          new HeadObjectCommand({ Bucket: s3.config.bucket, Key: key }),
        );
        return { provider: 's3', bucket: s3.config.bucket, key };
      } catch (err) {
        if (isS3NotFoundError(err)) throw new ObjectNotFoundError();
        throw err;
      }
    }

    let entityDir = this.getPrivateObjectDir();
    if (!entityDir.endsWith('/')) {
      entityDir = `${entityDir}/`;
    }
    const objectEntityPath = `${entityDir}${entityId}`;
    const { bucketName, objectName } = parseObjectPath(objectEntityPath);
    const bucket = objectStorageClient.bucket(bucketName);
    const objectFile = bucket.file(objectName);
    const [exists] = await objectFile.exists();
    if (!exists) {
      throw new ObjectNotFoundError();
    }
    return objectFile;
  }

  normalizeObjectEntityPath(rawPath: string): string {
    const s3Config = getS3Config(this.env);
    if (s3Config && (rawPath.startsWith('https://') || rawPath.startsWith('http://'))) {
      const url = new URL(rawPath);
      let key = decodeURIComponent(url.pathname).replace(/^\/+/, '');
      if (key.startsWith(`${s3Config.bucket}/`)) {
        key = key.slice(s3Config.bucket.length + 1);
      }
      const prefixWithSlash = s3Config.privatePrefix ? `${s3Config.privatePrefix}/` : '';
      if (prefixWithSlash && key.startsWith(prefixWithSlash)) {
        return `/objects/${key.slice(prefixWithSlash.length)}`;
      }
      if (!prefixWithSlash && key) {
        return `/objects/${key}`;
      }
      return `/${key}`;
    }

    if (!rawPath.startsWith('https://storage.googleapis.com/')) {
      return rawPath;
    }

    const url = new URL(rawPath);
    const rawObjectPath = url.pathname;

    let objectEntityDir = this.getPrivateObjectDir();
    if (!objectEntityDir.endsWith('/')) {
      objectEntityDir = `${objectEntityDir}/`;
    }

    if (!rawObjectPath.startsWith(objectEntityDir)) {
      return rawObjectPath;
    }

    const entityId = rawObjectPath.slice(objectEntityDir.length);
    return `/objects/${entityId}`;
  }

  async trySetObjectEntityAclPolicy(
    rawPath: string,
    aclPolicy: ObjectAclPolicy,
  ): Promise<string> {
    const normalizedPath = this.normalizeObjectEntityPath(rawPath);
    if (!normalizedPath.startsWith('/')) {
      return normalizedPath;
    }

    const objectFile = await this.getObjectEntityFile(normalizedPath);
    if (isS3ObjectRef(objectFile)) {
      const s3 = this.resolveS3();
      if (!s3) {
        throw new Error('S3 ACL update requires S3 configuration.');
      }
      const head = await s3.client.send(
        new HeadObjectCommand({ Bucket: objectFile.bucket, Key: objectFile.key }),
      );
      await s3.client.send(
        new CopyObjectCommand({
          Bucket: objectFile.bucket,
          Key: objectFile.key,
          CopySource: `${objectFile.bucket}/${encodeURIComponent(objectFile.key).replace(/%2F/g, '/')}`,
          ContentType: head.ContentType,
          MetadataDirective: 'REPLACE',
          Metadata: {
            ...(head.Metadata ?? {}),
            [S3_ACL_METADATA_KEY]: JSON.stringify(aclPolicy),
          },
        }),
      );
      return normalizedPath;
    }

    await setObjectAclPolicy(objectFile, aclPolicy);
    return normalizedPath;
  }

  async canAccessObjectEntity({
    userId,
    objectFile,
    requestedPermission,
  }: {
    userId?: string;
    objectFile: StoredObjectRef;
    requestedPermission?: ObjectPermission;
  }): Promise<boolean> {
    if (isS3ObjectRef(objectFile)) {
      const s3 = this.resolveS3();
      if (!s3) return false;
      const head = await s3.client.send(
        new HeadObjectCommand({ Bucket: objectFile.bucket, Key: objectFile.key }),
      );
      const raw = head.Metadata?.[S3_ACL_METADATA_KEY];
      if (!raw) return false;
      const policy = JSON.parse(raw) as ObjectAclPolicy;
      const perm = requestedPermission ?? ObjectPermission.READ;
      if (policy.visibility === 'public' && perm === ObjectPermission.READ) {
        return true;
      }
      return Boolean(userId && policy.owner === userId);
    }

    return canAccessObject({
      userId,
      objectFile,
      requestedPermission: requestedPermission ?? ObjectPermission.READ,
    });
  }
}

function parseObjectPath(path: string): {
  bucketName: string;
  objectName: string;
} {
  if (!path.startsWith('/')) {
    path = `/${path}`;
  }
  const pathParts = path.split('/');
  if (pathParts.length < 3) {
    throw new Error('Invalid path: must contain at least a bucket name');
  }

  const bucketName = pathParts[1];
  const objectName = pathParts.slice(2).join('/');

  return {
    bucketName,
    objectName,
  };
}

async function signObjectURL({
  bucketName,
  objectName,
  method,
  ttlSec,
}: {
  bucketName: string;
  objectName: string;
  method: 'GET' | 'PUT' | 'DELETE' | 'HEAD';
  ttlSec: number;
}): Promise<string> {
  const request = {
    bucket_name: bucketName,
    object_name: objectName,
    method,
    expires_at: new Date(Date.now() + ttlSec * 1000).toISOString(),
  };
  const response = await fetch(
    `${REPLIT_SIDECAR_ENDPOINT}/object-storage/signed-object-url`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(30_000),
    },
  );
  if (!response.ok) {
    throw new Error(
      `Failed to sign object URL, errorcode: ${response.status}, ` +
        `make sure you're running on Replit`,
    );
  }

  const body = (await response.json()) as Record<string, string>;
  const signedURL = body['signed_url'];
  return signedURL;
}
