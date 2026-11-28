# Production Resources routing repair — 2026-11-28

## Confirmed cause

The read-only production investigation reproduced HTTP 500 on Resources and
Events, while Careers, Blog and public Express resource endpoints returned 200.
Unfiltered runtime logs for the serving revision recorded `TypeError: fetch
failed` caused by `connect ECONNREFUSED 127.0.0.1:80` at
2026-11-28T10:49:51.239Z–10:49:51.240Z. The production process topology identified
Express on port 8080 and Next.js on 22619.

The initial local production run with the old port-80 setting passed: that
gateway exists in the workspace. Therefore the production-specific refusal was
confirmed from deployed server logs, not reproduced as a local 500. Do not
claim that local success alone established production health.

## Minimal change

The validated artifact configuration now overrides only the production run's
`ESOKO_INTERNAL_API_BASE_URL` to `http://127.0.0.1:8080/api/`. Development keeps
the port-80 preview gateway. No data adapter, publication guard, CMS credential,
database, API process or UI was changed. This configuration takes effect on
the published site only after the user republishes.

## Commands and results

The Next development workflow was stopped for the build. Other workflows were
not restarted. Temporary process-scoped settings were used, not saved secrets
or project environment-variable changes.

```sh
ESOKO_PUBLIC_SITE_URL=https://esokocom.replit.app \
ESOKO_INTERNAL_API_BASE_URL=http://127.0.0.1:80/api/ \
pnpm --filter @workspace/esoko-next run build

# Initial comparison; stopped before the next production server was started:
ESOKO_PUBLIC_SITE_URL=https://esokocom.replit.app \
ESOKO_INTERNAL_API_BASE_URL=http://127.0.0.1:80/api/ PORT=22619 \
pnpm --filter @workspace/esoko-next run start

# Reuse the successful build with the corrected production runtime setting:
ESOKO_PUBLIC_SITE_URL=https://esokocom.replit.app \
ESOKO_INTERNAL_API_BASE_URL=http://127.0.0.1:8080/api/ PORT=22619 \
pnpm --filter @workspace/esoko-next run start

python3 artifacts/esoko-next/tests/production-api-config.test.py
pnpm --filter @workspace/esoko-next typecheck
pnpm --filter @workspace/esoko-next exec node --test \
  tests/careers-delivery.test.mjs tests/website-delivery.test.mjs
git diff --check
```

- Optimized Next build: passed.
- Corrected `next start`: ready; no server exceptions in the exercised request log.
- Configuration regression checks: 4 passed, no network or database access.
- Mocked Careers/website delivery tests: 24 passed, 0 failed.
- TypeScript and whitespace checks: passed.
- Raw-HTML GET checks with the corrected runtime setting: HTTP 200, nonempty
  title, description, Open Graph title/description/image, production canonical
  origin and retained noindex on Home, Careers, Resources, all eight Resources
  type/alias listings (blog, events, podcasts, webinars, research,
  customer-stories, reports, guides), a linked published vacancy and a linked
  research detail page.
- Desktop Resources screenshot under the local production server: rendered
  correctly. No UI redesign was performed.

## Limitations and verification corrections

- An initial ad-hoc smoke assertion used the nonexistent public URL
  `/resources/research-reports/` and failed with 404. The correct public route
  is `/resources/research/`, which passed. The application was not changed to
  accommodate the incorrect test URL.
- The nonexistent Blog detail returned HTTP 404 with the not-found marker and
  noindex. A nonexistent Careers detail displayed "Vacancy unavailable" with
  the Next not-found marker and noindex, but returned HTTP 200 because its
  response was streamed; this was observed with both Node and Googlebot user
  agents. A strict Careers HTTP-404 assertion failed. Strict status handling
  remains a separate issue; no loading boundaries were removed to hide it.
- The published Careers page was already healthy at investigation time.
  The historical November 9 Careers error is not assigned a speculative cause.
- No source of the reported unload-policy warning was established. No security
  policy was weakened and no hydration-warning suppression was added.
- CMS vacancy content and the QA delivery source are not launch-certified.
- No form submissions, real AI requests, database connections/queries,
  migrations, schema pushes, API restarts or production modifications were
  performed for this repair. Normal read-only public application GETs were
  used; these may read application data through the existing API.
- Publishing and post-publish verification remain pending. After the user
  republishes, recheck the deployed revision, Resources/Careers/list/detail
  responses and raw metadata, and inspect fresh runtime logs before closing
  the task.

## Generated output

Next wrote ignored build/type-cache output and temporarily changed
`next-env.d.ts` from development to production type paths. Returning to the
managed development workflow regenerates its development references. Build
logs and screenshots used for this investigation were temporary diagnostic
files, not public assets.
