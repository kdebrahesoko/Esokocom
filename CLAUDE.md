# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Environment and package manager

- pnpm workspace. Use Node 24 and pnpm 10.26.1 (see `.nvmrc`, root `engines`). The root `preinstall` hook rejects npm and yarn; never run `npm install`.
- Install with `pnpm install --frozen-lockfile --ignore-scripts`. Lifecycle scripts are disabled on purpose. Do not regenerate `pnpm-lock.yaml`, and do not enable scripts globally.
- The README says native Windows is not certified. Several scripts use POSIX syntax (`PORT=... pnpm ...`, `sh -c`). On Windows, prefer WSL2 for running services or scripts that set env vars inline.

## Commands

Root (all workspace packages):
- `pnpm run typecheck`: builds the library declarations (`tsc --build`), then typechecks every `artifacts/*` package and `scripts`.
- `pnpm run build`: typecheck, then `build` in every package that has one.

Single package (use `--filter`, names come from each `package.json`):
- API tests: `pnpm --filter @workspace/api-server run test`. A single file: `pnpm --filter @workspace/api-server exec vitest run src/lib/accountPermissions.test.ts`. A single test: add `-t "name"`.
- API build: `pnpm --filter @workspace/api-server run build` (esbuild to `dist/index.mjs`).
- Mobile tests: `pnpm --filter @workspace/esoko-mobile run test` (Node `--test` server tests plus Vitest). Single Vitest file: `pnpm --filter @workspace/esoko-mobile exec vitest run context/AppContext.test.tsx`.
- Next.js preview tests: no package script. Run `node --test --test-concurrency=1 artifacts/esoko-next/tests/*.test.mjs`, or one file: `node --test artifacts/esoko-next/tests/careers.test.mjs`.
- Next.js preview: `pnpm --filter @workspace/esoko-next run typecheck` and `... run build`.
- Website typecheck needs generated API-client declarations first: `pnpm --filter @workspace/esoko-website run typecheck:prepare` then `... run typecheck`.
- Website browser checks (need a running site and Playwright Chromium): `pnpm --filter @workspace/esoko-website run test:leadership http://localhost:5173`, `PLAYWRIGHT_BASE_URL=http://localhost:5173 pnpm --filter @workspace/esoko-website run test:visual`, `... run test:company-seo`. Missing visual baselines fail by design; `test:visual:update` only after reviewing the diffs.
- Design-system tokens: `pnpm --filter @workspace/esoko-design-system run tokens` regenerates the token outputs (`tokens.json` is the source).
- OpenAPI client codegen: `pnpm --filter @workspace/api-spec run codegen` (Orval, from `lib/api-spec/openapi.yaml`). It rewrites `lib/api-client-react/src/generated` and `lib/api-zod/src/generated`; do not hand-edit those files.

No ESLint or Biome config exists. Prettier is a root devDependency but has no config file in the repo.

## Local development and what is safe to run

Dev servers: `pnpm --filter @workspace/esoko-website run dev` (Vite, `PORT`, `BASE_PATH`), `pnpm --filter @workspace/esoko-design-system run dev`, and the others in each `.replit-artifact/artifact.toml`. In the Replit workspace, the existing managed workflows already run these services; do not start duplicates.

Before running anything that touches the database, read `lib/db/README.md` and `replit.md`:
- API startup is not read-only. After the readiness check it runs the super-admin bootstrap (inserts a user if the env vars are set) and the resource scheduler (publishes due resources and writes audit rows).
- The API test suite is written for a real database (`artifacts/api-server/vitest.config.ts` runs integration tests serially against it). Do not run it against production.
- Never run `drizzle-kit push`, `push-force`, or `runMigrations` without explicit approval. Migrations are not run at startup or in post-merge hooks.
- `DATABASE_URL` is Replit-managed. Do not print it, override it, or point tooling at the external database.

## Architecture: the big picture

**Services and routing.** The app is several separately built artifacts behind one Replit gateway. Each artifact's `.replit-artifact/artifact.toml` defines its path prefix and port:
- `/api` → `artifacts/api-server` (Express 5, port 8080)
- `/` → `artifacts/esoko-website` (Vite SPA, Wouter; the live public site)
- `/esoko-next` → `artifacts/esoko-next` (Next.js 16 App Router; a parallel preview, not live)
- `/mobile` → `artifacts/esoko-mobile` (Expo)
- `/esoko-design-system` and `/__mockup` → design tools

The Next preview calls the API at `/api/...`, not under its own prefix (`ESOKO_INTERNAL_API_BASE_URL`). The website calls the API through `@workspace/api-client-react`.

**API server (`artifacts/api-server`).** `src/index.ts` reads `PORT`, runs `verifyDatabaseReadiness()`, then listens, then starts the bootstrap and scheduler. `src/app.ts` mounts `routes/index.ts`, which mounts one router per domain (auth, submissions, jobs, resources, farm-data, storage, stats, health). Authorization is the `requireRole(...roles)` middleware in `src/lib/auth.ts`. Sessions are DB-backed (`sessions` table, hashed token, httpOnly cookie `esoko_sess`). The legacy `ADMIN_API_KEY` path (`lib/adminAuth.ts`, cookie `esoko_admin_sess`) still grants SUPER_ADMIN and is kept only for backward compatibility. `lib/accountPermissions.ts` is an inactive policy proposal and is not wired into middleware. Writes produce audit rows through `audit()`, which is fire-and-forget.

**Database (`lib/db`).** This is the single source of truth for the schema. `src/schema/*.ts` defines the tables, and `src/index.ts` exports the `db` pool and `verifyDatabaseReadiness()`. Migrations are reviewed SQL in `lib/db/migrations` with a Drizzle journal. Historical migrations must not be rewritten. Work in progress lives under `lib/db/proposals/` and `lib/db/src/proposals/`. Those files are not applied and are not imported by the app.

**Contracts.** `lib/api-spec/openapi.yaml` is the intended API contract. Orval generates `lib/api-client-react` (React Query hooks used by the website) and `lib/api-zod`. The API server does not use the generated Zod types everywhere; it has inline Zod schemas in several route files, and `routes/storage.ts` says so explicitly. Keep the OpenAPI spec, the generated client, and the route handlers in step when you change an endpoint.

**Design system (`artifacts/esoko-design-system`).** `tokens.json` (DTCG) is the source. The build script generates `src/index.css`, `src/next.css`, `src/generated/tokens.tsx` and `public/favicon.svg`. The package is consumed as `@workspace/esoko-design-system` with subpath exports (`/components/*`, `/lib/*`, `/hooks/*`). Every source file there is `.tsx`, including non-JSX modules; do not add `.ts` files. Change colours and type in `tokens.json`, then regenerate. Read `artifacts/esoko-design-system/docs/AGENTS.md` before changing a component family.

**Two web front ends.** `esoko-website` is the production site and `esoko-next` is a preview migration of it. They overlap heavily (both have navbar, resource, careers and product pages). Check the route inventory in `replit.md` before assuming a page is final. Changes to the live site do not automatically reach the Next preview, and the reverse is also true. The Next preview requires reading the Next docs in `node_modules/next/dist/docs/` before writing code (see `artifacts/esoko-next/AGENTS.md`).

**Mobile (`artifacts/esoko-mobile`).** Expo Router app. It uses its own colour tokens and local state (`context/AppContext.tsx`). Check whether a screen depends on the API before assuming it does.

**Scheduled work.** The resource scheduler (`artifacts/api-server/src/lib/scheduler.ts`) runs in every API process every 60 seconds. It is not coordinated across instances, so scaling the API out needs a change here first.

## Constraints you will hit

- Storage uses the Replit sidecar at `127.0.0.1:1106` (`lib/objectStorage.ts`). Object-storage features do not work outside Replit.
- Required env for the API: `PORT`, `DATABASE_URL`. Optional: `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD`, `ADMIN_API_KEY`, `PUBLIC_OBJECT_SEARCH_PATHS`, `PRIVATE_OBJECT_DIR`. The Next preview also needs `ESOKO_WEBSITE_DELIVERY_KEY` and `AI_INTEGRATIONS_OPENAI_*`. Do not commit values.
- `.gitignore` does not exclude `.env` files. Create them only with care.
- Production publishing and schema changes are gated by separate approvals. Do not treat a passing local test as production readiness; see `replit.md`.
