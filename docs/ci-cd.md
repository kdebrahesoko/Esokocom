# CI/CD (Jenkins + esoko shared library)

Jenkins builds this repo into **one image**, `esoko/esokocom`, using the esoko Jenkins shared library (`servicePipeline`, v1.3.5). The image works like the single Replit deployment: one Node process on port 8080, where the Express API serves `/api` and the built website serves every other path.

| | |
|---|---|
| Image | `esoko/esokocom` |
| Contents | `artifacts/api-server` (Express, esbuild bundle) + `artifacts/esoko-website` (Vite build, in `/app/public`) |
| Runtime | `esoko/node:24` (uid 1000, tini, no npm/pnpm) |
| Port | 8080 |
| Health | `/api/healthz` |

The mobile app, `esoko-next`, the design system and the mockup sandbox are not in the image.

## Files

- `Jenkinsfile` (root): one `servicePipeline(...)` call, for one Jenkins job.
- `Dockerfile` (root): used for every branch and for release tags.
- `.dockerignore` (root). The build context is the repo root, so the build can use the pnpm workspace (`pnpm-lock.yaml`, `lib/*`).
- Installs use `pnpm install --frozen-lockfile --ignore-scripts`, the same as `CLAUDE.md`: lifecycle scripts stay off and the lockfile is never regenerated.

## Needed in the app: serve the website from Express (dev change)

**How the image runs the site today:** like the Replit deployment, one container serves all three apps.
`docker/site-router.mjs` is preloaded into the API process (`node --import`). It starts the Next.js site (`esoko-next`)
as a child process on `localhost:3000` and routes every request that reaches port 8080:

| Path | Goes to |
|---|---|
| `/api`, `/api/*` | the API (Express), unchanged |
| `/admin`, `/admin/*`, `/assets/*` | the Vite admin SPA in `STATIC_DIR`, with `index.html` for `/admin/*` client-side routes and 404 for missing `/assets/*` |
| everything else (`/`, `/company`, `/sectors/*`, `/solutions/*`, `/careers/*`, `/resources/*`, `/_next/*`, `/site-assets/*`, `/assistant/*`, `/weather-data/*`) | Next.js (`esoko-next`, built at root `/` with `NEXT_BASE_PATH=""`) |

If Next.js exits, the container exits (and is restarted); stopping the container stops Next.js too. In root production builds (`BASE_PATH=""`), Next.js is crawlable and does not emit `X-Robots-Tag: noindex`. Set `ESOKO_NOINDEX=true` on non-production staging environments (such as QA) to keep them excluded from search engines.

The image sets `STATIC_DIR=/app/public`. The API has to serve that folder, so `artifacts/api-server/src/app.ts` needs this after `app.use("/api", router);`. Without it, the image answers `/api` only and the website paths return 404.

```ts
import path from "node:path";

// Serve the built website (the Docker image sets STATIC_DIR). Every path outside /api falls back
// to index.html, so client-side routes work. On Replit STATIC_DIR is unset and nothing changes.
const staticDir = process.env.STATIC_DIR;
if (staticDir) {
  app.use(express.static(staticDir, { index: false }));
  app.get(/^(?!\/api(\/|$)).*/, (_req, res) => {
    res.sendFile(path.join(staticDir, "index.html"));
  });
}
```

## What runs on each branch

| Branch / tag | What Jenkins does |
|---|---|
| any branch | Trivy repo scan |
| `development` | build, image scan, push `esoko/esokocom:alpha` (`devBranch: 'development'`) |
| `main` | build and image scan; no push |
| pull requests | build and image scan, no push (needs PR discovery on the Jenkins job) |
| `vX.Y.Z` tag | build, PROD image scan, push `esoko/esokocom:vX.Y.Z` |

`scanGate: 'enforce'` blocks a release when the PROD image scan finds a CRITICAL vulnerability that has a fix available. The build fails before the push. The Trivy report attached to the build lists the packages to upgrade.

A release tag also deploys to prod: with `gitopsFile: 'apps/esoko-website/esokocom.yaml'`, Jenkins commits the new tag to that HelmRelease in `esoko-gitops` and Flux rolls it out (namespace `esoko-website`). QA (https://qa-esokocom.esoko.com, docker3) runs `:alpha` from `development`. Deployment runbook: `prod/k8s/esokocom/README.md` in the infra repo.

Release tags must be semver, `vX.Y.Z` (an optional `-suffix` is allowed). They are cut from `main`.

## Jenkins setup

One multibranch pipeline job, `esokocom`, on this repository. Script Path is the default, `Jenkinsfile`. Branch Sources → GitHub needs to discover branches and tags, plus pull requests for PR builds.

## Building locally

```bash
docker build -t esokocom .
docker run --rm -p 8080:8080 -e DATABASE_URL=... esokocom   # http://localhost:8080 and /api/healthz
```

For a full local stack with PostgreSQL and MinIO S3, use the root `docker-compose.yml` and `.env.production.example`:

```bash
docker compose up --build
pnpm --filter @workspace/scripts run verify-golive -- --url http://localhost:8080 --check-legacy-redirect
```

To copy existing Replit GCS objects to your target S3 bucket before cutover (read-only on GCS, never deletes originals):

```bash
S3_BUCKET=... S3_REGION=... S3_ACCESS_KEY_ID=... S3_SECRET_ACCESS_KEY=... \
  pnpm --filter @workspace/api-server exec tsx src/scripts/migrate-gcs-to-s3.ts --dry-run
# Add --execute once the dry-run list looks right
```

`vite.config.ts` aliases `@assets` to `attached_assets/`. All eight `attached_assets/sector-*.webp` source images are committed directly to the repository.

## Runtime configuration

Set these on the container. Secrets come from the deployment's secret store, never from this repo or the Dockerfile.

| Variable | Notes |
|---|---|
| `DATABASE_URL` | required. The API checks the database and its tables at startup and exits if they're missing. It does not run migrations. |
| `PORT` | `8080` (set in the image) |
| `STATIC_DIR` | `/app/public` (set in the image): the built Vite admin SPA |
| `NEXT_DIR`, `NEXT_PORT`, `NEXT_BASE_PATH` | set in the image (`/app/web`, `3000`, `""` for root `/`) |
| `ESOKO_PUBLIC_SITE_URL` | required: the site's public origin, e.g. `https://www.esoko.com` or `https://qa-esokocom.esoko.com`. The build bakes `https://www.esoko.com` into pre-rendered pages. |
| `ESOKO_NOINDEX` | optional: set `true` on QA/staging to emit `X-Robots-Tag: noindex, nofollow, noarchive` and `robots: noindex`. Leave unset on production. |
| `ESOKO_WEBSITE_DELIVERY_KEY` | required: content-api delivery key for the CMS content (careers, resources, blog). |
| `ESOKO_WEBSITE_DELIVERY_API_URL` | content-api delivery URL. Default is QA (`https://qa-content-api.esoko.com/...`); prod must set the prod one. |
| `AI_INTEGRATIONS_OPENAI_BASE_URL`, `AI_INTEGRATIONS_OPENAI_API_KEY` | optional: the site assistant. Off Replit, an OpenAI-compatible endpoint (e.g. `https://api.openai.com/v1`) and API key. |
| `ESOKO_INTERNAL_API_BASE_URL` | leave unset in the container: the router points Next.js at this container's API (`http://127.0.0.1:8080/api/`) |
| `ADMIN_API_KEY`, `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD` | admin access and the first super admin |
| `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | S3-compatible object storage for external/local deployments. When `S3_BUCKET` is set, the API uses `@aws-sdk/client-s3` instead of Replit's local GCS sidecar. Standard `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` or IAM roles also work. |
| `S3_ENDPOINT`, `S3_FORCE_PATH_STYLE`, `S3_PUBLIC_PREFIX`, `S3_PRIVATE_PREFIX` | optional S3 settings for MinIO/R2/Spaces (`S3_FORCE_PATH_STYLE` defaults to `true` when `S3_ENDPOINT` is set; prefixes default to `public` and `.private`). |
| `PUBLIC_OBJECT_SEARCH_PATHS`, `PRIVATE_OBJECT_DIR` | used only on Replit when `S3_BUCKET` is unset. |
| `LOG_LEVEL` | optional |

**One replica only (for now):** startup isn't read-only. After the database check, the API creates the super admin (if those variables are set) and starts the resource scheduler. The scheduler runs every 60 seconds in every API process and isn't coordinated across instances, so run a single replica until `src/lib/scheduler.ts` gets a lock. With one container, the site can't be scaled separately from the API either.

**Object storage:** `src/lib/objectStorage.ts` automatically selects S3 (`@aws-sdk/client-s3` + presigned URLs) whenever `S3_BUCKET` is set, preserving `/objects/...` paths, public object serving, and private HR CV download protection. On Replit (where `S3_BUCKET` is unset), it continues to use Replit's GCS sidecar seamlessly. Existing GCS objects should be copied to the target S3 bucket under the matching `public/` and `.private/` prefixes before cutover; original GCS objects are never deleted automatically.
