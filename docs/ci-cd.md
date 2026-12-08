# CI/CD (Jenkins + esoko shared library)

Two apps from this repo are built into container images by Jenkins, using the esoko Jenkins shared library (`servicePipeline`, v1.3.5):

| App | Folder | Image | Runtime | Port | Health |
|---|---|---|---|---|---|
| Website | `artifacts/esoko-website` | `esoko/esokocom-web` | `esoko/nginx:1.30` (static files, uid 101) | 8080 | `/healthz` |
| API | `artifacts/api-server` | `esoko/esokocom-api` | `esoko/node:24` (uid 1000, tini) | 8080 | `/api/healthz` |

The mobile app, `esoko-next`, the design system and the mockup sandbox are not built by Jenkins.

## Files

- `artifacts/<app>/Jenkinsfile`: two lines, one `servicePipeline(...)` call per app.
- `artifacts/<app>/Dockerfile`: one Dockerfile per app, used for every branch and for release tags.
- Installs use `pnpm install --frozen-lockfile --ignore-scripts`, the same as `CLAUDE.md`: lifecycle scripts stay off and the lockfile is never regenerated.
- `.dockerignore` at the root. The build context is always the **repo root**, so each Dockerfile can use the pnpm workspace: `pnpm-lock.yaml`, `lib/*` and `pnpm-workspace.yaml`.

## What runs on each branch

| Branch / tag | What Jenkins does |
|---|---|
| any branch | Trivy repo scan |
| `development` | build, image scan, push `:alpha` (`devBranch: 'development'`) |
| `main` | build and image scan; no push |
| pull requests | build and image scan, no push (needs PR discovery on the Jenkins job) |
| `vX.Y.Z` tag | build, PROD image scan, push `:vX.Y.Z` |

`scanGate: 'enforce'` blocks a release when the PROD image scan finds a CRITICAL vulnerability that has a fix available. The build fails before the push. The Trivy report attached to the build lists the packages to upgrade.

There is no `gitopsFile` yet, so a release tag pushes the image but deploys nothing. Add `gitopsFile: 'apps/<group>/<app>.yaml'` to the Jenkinsfile once the app has a HelmRelease in `esoko-gitops`.

Release tags must be semver, `vX.Y.Z` (an optional `-suffix` is allowed). They are cut from `main`.

## Jenkins setup (once per app)

Create one multibranch pipeline job per app, both pointing at this repository:

| Job | Build Configuration → Script Path |
|---|---|
| `esokocom-web` | `artifacts/esoko-website/Jenkinsfile` |
| `esokocom-api` | `artifacts/api-server/Jenkinsfile` |

Branch Sources → GitHub needs to discover branches and tags, plus pull requests for PR builds. Every push builds in both jobs. That's harmless: if an app didn't change, its image comes out identical.

## Building locally

From the repo root:

```bash
docker build -f artifacts/esoko-website/Dockerfile -t esokocom-web .
docker build -f artifacts/api-server/Dockerfile -t esokocom-api .

docker run --rm -p 8080:8080 esokocom-web                     # http://localhost:8080
docker run --rm -p 8081:8080 -e DATABASE_URL=... esokocom-api  # http://localhost:8081/api/healthz
```

## API runtime configuration

Set these on the container. Secrets come from the deployment's secret store, never from this repo or the Dockerfile.

| Variable | Notes |
|---|---|
| `DATABASE_URL` | required. The API checks the database and its tables at startup and exits if they're missing. It does not run migrations. |
| `PORT` | `8080` (set in the image) |
| `ADMIN_API_KEY`, `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD` | admin access and the first super admin |
| `PUBLIC_OBJECT_SEARCH_PATHS`, `PRIVATE_OBJECT_DIR` | object storage paths |
| `LOG_LEVEL` | optional |

**One replica only (for now):** startup isn't read-only. After the database check, the API creates the super admin (if those variables are set) and starts the resource scheduler. The scheduler runs every 60 seconds in every API process and isn't coordinated across instances, so run a single replica until `src/lib/scheduler.ts` gets a lock.

**Object storage:** `src/lib/objectStorage.ts` gets its Google Cloud credentials from Replit's local sidecar (`http://127.0.0.1:1106`), which only exists on Replit. Outside Replit, uploads and downloads will fail until the app is changed to use normal Google Cloud credentials, for example a service account through `GOOGLE_APPLICATION_CREDENTIALS`.

## Routing

On Replit, one deployment serves both apps: `/` is the website and `/api` is the API. With these images, the ingress has to do the same: `/api` goes to `esokocom-api:8080` and everything else goes to `esokocom-web:8080`.
