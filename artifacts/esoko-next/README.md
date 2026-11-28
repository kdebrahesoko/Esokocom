# Esoko Next.js migration preview

This is a separate App Router artifact, not an in-place conversion.

- Preview: `/esoko-next/`
- Existing website: `/` (unchanged)
- Existing Express API: `/api` (unchanged)
- Artifact ID: `artifacts/esoko-next`; assigned port: `22619`
- Public Resources pages now read the existing Express API server-side.
- No database imports, authentication changes, shared-library changes or API changes.

## Commands

```sh
pnpm --filter @workspace/esoko-next run typecheck
pnpm --filter @workspace/esoko-next run build
```

Run the registered `artifacts/esoko-next: web` workflow for development.
It supplies `PORT` and `BASE_PATH`. Development invokes `next dev`; production
configuration builds with `next build` and runs `next start`. Both servers bind
to `0.0.0.0` and use the workflow-supplied port. Do not start duplicate services.
Production commands are configuration only: this artifact has not been published.

## Registration

With explicit user approval, the supported `react-vite` creation type registered
the artifact and allocated its ID/port. Its generated template was removed.
The configuration validation tool accepted replacement of static serving and
SPA rewrites with a Node-backed Next.js build/run service.

## Security version selection — 2026-11-07

Pinned Next.js **16.4.5**, npm publication **2026-11-03T18:01:54.667Z**.
Pinned React and React DOM **19.3.1**, published October 14, 2026. Registry
metadata confirms compatibility with Next.js's React peer range and Node 24.
The user explicitly approved a newer-security-patch exception to the original
October 24 cutoff. Existing workspace React catalog versions are unchanged.

Checked official sources:

- https://nextjs.org/blog/november-2026-security-release
- https://github.com/vercel/next.js/security/advisories/GHSA-7qx7-33qx-rqx2
- https://github.com/vercel/next.js/security/advisories/GHSA-pc58-hwjq-p385
- https://react.dev/blog/2025/12/11/denial-of-service-and-source-code-exposure-in-react-server-components

The November Next.js release identifies 16.4.5 as patched, including fixes for
image optimization and response disclosure. The React advisory includes the
January 26, 2026 follow-up RSC fixes and warns earlier patches were incomplete.
This is a dated advisory review, not a guarantee against undiscovered issues.
Recheck advisories before expanding features or publishing.

## Boundaries and next stages

The foundation root makes no API requests. Public Resources have migrated to
`/esoko-next/resources/`, all eight existing type segments and their detail
routes, including the `reports`/`guides` aliases. Public Careers has also migrated;
remaining public pages come next and admin CMS last. API URLs remain `/api/...`, not
`/esoko-next/api/...`. Session handling needs separate implementation review.
No account forms or fake login have been added.

The preview is marked noindex in metadata and response headers; that is not
access control. Build output stays in ignored `.next/`. The old website remains
the working reference. Do not publish before the existing recovery gate is met.

## Foundation verification — 2026-11-07

- Package-local `typecheck`: passed before build and after development type generation.
- `next build`: passed, including Next.js TypeScript checks and prerendering.
- Only this artifact's workflow was explicitly started/restarted for verification.
- Proxied `/esoko-next/`: HTTP 200; all 17 referenced CSS/JavaScript/favicon
  asset URLs returned HTTP 200.
- Desktop screenshot: foundation rendered correctly. The screenshot browser
  recorded HMR WebSocket 502 errors; separate WebSocket connection checks through
  both the development domain and local shared proxy subsequently succeeded.
  Hot-update behavior was not browser-tested.
- Validated Node service metadata remained intact after install/build/start.
- Existing lockfile importer entries are unchanged; only this artifact adds an
  importer. Existing protected application and shared-library files are unchanged.
- `git diff --check`: passed.

Next generated `AGENTS.md`, updated `next-env.d.ts`, and wrote ignored `.next/`
and TypeScript incremental metadata. No API requests, database operations,
migrations, production start, or deployment were part of foundation verification.

## Phase 2: public Resources

### Server environment and routing

`ESOKO_INTERNAL_API_BASE_URL` is server-only and includes the API prefix.
Development supplies `http://127.0.0.1:80/api/` through the shared preview
proxy. Production overrides this in the service's production run environment
with `http://127.0.0.1:8080/api/`, reaching Express on its assigned listener.
The production container does not have the workspace gateway listening on
loopback port 80. These are configured internal addresses, not hosts embedded
in application source or `NEXT_PUBLIC_` variables. No browser API base or
backend credentials are injected into HTML.

A different supported hosting topology must set this variable to its reachable
API base without changing the server adapter. Keep the production override
aligned with the API artifact's assigned port. Do not point it at an admin
endpoint, another database/project, or an untrusted origin.

`ESOKO_PUBLIC_SITE_URL` is a separate public HTTP(S) origin used for absolute
canonical, OG/Twitter image and JSON-LD URLs. Development can use the
workflow-provided `REPLIT_DEV_DOMAIN` when the explicit variable is absent.
**Production requires the actual published origin set explicitly before
switchover.** Do not use a development domain or the internal API address as a
production canonical origin. No production variable was set in this work.
It is read at request time; this origin is not needed to prerender the root.

### Rendering, freshness and publication safety

- Landing, type listings, detail content, forms, cards and media panels are
  Server Components. Only clipboard feedback and the error retry boundary
  are client components.
- Public API list/detail calls always use the existing public endpoints and
  never forward cookies or credentials. Source review confirmed these endpoints
  require database status `Published`; the adapter checks response status again.
- Cached content and taxonomy use `next: { revalidate: 60 }`. Next's timed
  revalidation is request-driven, not a background scheduler or a strict
  60-second freshness SLA. CMS edits require no rebuild.
- Each request also checks uncached list membership or detail availability.
  A cached resource is omitted/404 when it is no longer public. A failed live
  check fails closed instead of serving the cached content. No full-page cache
  is used for these dynamic routes. List counts come from the live response.
  New/reordered entries can temporarily be absent while the content cache refreshes.
- Development HMR fetch caching is disabled so it does not bypass live checks.
- HTML content is sanitized server-side with an allowlist adapted from the
  existing site's DOMPurify policy. Script/event-handler URLs are not permitted.
- Query filters, categories, tags, pagination, webinar filter values and type
  mappings use the existing API semantics. The backend's webinar Live status
  remains URL-based; this migration does not make it time-accurate.

### Sharing and preview restrictions

`generateMetadata` returns resource SEO title/description, absolute OG image,
Twitter large-image card and canonical URL. Metadata streaming is disabled so
these tags are in the initial HTML for WhatsApp, LinkedIn and other consumers.
Detail pages include escaped Article JSON-LD. Resource `featuredImageUrl` is used
when available; the six current published resources have none, so an existing
Esoko field photo copied from the old website is used as a JPEG fallback.

Noindex is retained in both metadata and response headers. This is not access
control, and social providers may cache or choose not to show a preview. Actual
WhatsApp/LinkedIn previews have not been certified in this private development
environment. Their image fetchers need a publicly accessible image.

### Phase 2 checks — 2026-11-07

- Explicit `allowedDevOrigins`: exact Replit development hostname plus local
  screenshot hostname; no global wildcard.
- HMR handshakes including each Origin: HTTP 101. Desktop and mobile screenshot
  browser logs confirmed `[HMR] connected`, without the previous 502 errors.
- Foundation production build plus `next start` on assigned port 22619:
  root HTTP 200; returned to the managed development workflow.
- Completed Resources TypeScript check and production build: passed. Routes
  are reported as dynamic server-rendered pages. Build did not fetch API data.
- 19 database-write-free HTTP page checks passed: six detail pages, landing,
  eight type listings, three unavailable/unknown routes (404), and empty search.
  All six detail responses had metadata in `<head>`, absolute OG/Twitter images,
  Article JSON-LD, body content and noindex without JavaScript execution.
- Desktop landing and mobile article screenshots rendered correctly.
- Protected existing application/library source remained unchanged.

Verification used only public GET endpoints; no CMS edits, unpublish tests,
database writes/queries through database tools, downloads, account actions or
deployment occurred. Revalidation/withdrawal behavior is implemented but has
not been demonstrated by modifying a live resource. Pagination beyond the
current six published records and external media/playback providers were not
exercised. The completed Resources pages have not been run in production mode
against a published production origin; the `next start` test covered the
foundation root before Resources implementation.

## Current website CMS integration — 2026-11-19

The user approved switching **public Next.js Careers listings and application
links** and **Resources Blog** to the supplied `esoko-website` content-delivery workspace. This supersedes the
Express vacancy reads and embedded application form described in historical
Phase 3 below. Staff jobs/applications, the Express API, and existing database
records are unchanged.

- `ESOKO_WEBSITE_DELIVERY_KEY` is a required **server-only secret**. Never use a
  `NEXT_PUBLIC_` variable or include it in client code, logs, fixtures, or URLs.
- Optional server-only `ESOKO_WEBSITE_DELIVERY_API_URL` overrides the approved QA
  endpoint `https://qa-content-api.esoko.com/api/v1/delivery/esoko-website/master/entries`.
  This is a QA source, not a certification for production. Older Careers
  credentials remain untouched but are not used by this integration. Other
  resource types retain their existing internal Express API configuration.
- The live response is `{ items, total, skip, limit }`; each entry has `sys`
  publication/slug metadata and localized `fields["fieldName"]["en-US"]`.
  Vacancy reads request `content_type=careers`, `order=-publishedAt`, and pages
  of ten. All pages are read, with bounds/duplicate checks, so the existing
  search and filters do not silently omit later vacancies.
- Only published vacancy entries with a non-future publication timestamp are
  shown. Fetches are uncached and server-side; failures remain explicit errors
  rather than showing seeded jobs or falling back to a different source.
- Details use `/careers/{slug}/`. HTML descriptions are sanitized with a narrow
  tag/attribute allowlist; active content and tracking images are removed.
  Metadata and preview-wide noindex remain in place.
- Careers maps `employment-type`, `closing-date`, and `apply-url` exactly.
  “Apply now” opens each valid HTTPS `apply-url` in a new tab. These roles never
  mount the legacy CV form or post CMS identifiers to the Express applications
  endpoint. Missing/unsafe URLs show a notice; expired external roles do not
  offer an application button. Legacy helpers/form remain available for other
  existing internal callers.
- The supplied example/live QA vacancy includes Bitwarden-related copy.
  Production vacancy content and a production delivery endpoint need owner
  review before launch. Old internal job-ID URLs are not guessed or mapped to
  unrelated CMS roles.
- Blog reads use `content_type=blog`. `body`, `excerpt`, `cover-image`,
  `featured`, `categories`, and `tags` are mapped from the actual delivery
  response. The delivery API resolves `cover-image` to a public HTTPS URL;
  unresolved asset IDs are errors, never guessed storage paths. Article HTML is
  sanitized. List/detail metadata, Open Graph, Twitter and Article JSON-LD use
  the existing server-rendered resource presentation.
- Blog replaces the previous Blog source on `/resources/blog/`, its existing
  Guides alias, and the combined Resources landing/featured area. CMS IDs use
  a string namespace distinct from internal numeric resource IDs. Combined
  resources are filtered and paginated after merging, so counts/search do not
  silently omit one source. Taxonomy is derived from real published Blog fields
  and merged by slug. Other typed resource listings/details retain their
  existing API paths, and their taxonomy reads do not depend on the new CMS.
- The current QA role has an empty `apply-url`, so it displays an unavailable
  notice instead of an application button. No application URL was invented.

Verification:

```bash
pnpm --filter @workspace/esoko-next run typecheck
node --test --test-concurrency=1 artifacts/esoko-next/tests/*.test.mjs
node artifacts/esoko-next/tests/careers-delivery.browser.mjs
git diff --check
```

The browser check reads the live QA feed, mocks existing Express API requests,
and intercepts application navigation. It does not submit an application or
contact the external form. Unit checks inject mock fetch functions; they never
use a live delivery key.

Integration verification in this change: TypeScript passed; 186 unit/contract
checks passed sequentially. The first parallel run hit an existing 1-second
VM timeout in the public-form harness; no timeout or assertions were changed.
The normal repository-wide `git diff --check` hung; the scoped check passed
with external diff/text conversion and the filesystem monitor disabled for
that command only:

```bash
git -c core.fsmonitor=false diff --no-ext-diff --no-textconv --check -- artifacts/esoko-next .agents/memory
```

Live CMS GETs succeeded for both models and confirmed resolved Blog images.
Preview screenshots/raw-HTML/browser verification remain **blocked**: the
Next.js managed restart twice reported readiness-check failure despite its
log reporting `Ready`; afterwards the artifact returned 502 and its port was
not listening. The existing website still returned 200. No artifact/workflow
configuration, production service, database, or API was changed to bypass this.
Do not treat this integration as visually or production certified until the
development workflow is healthy and the pending browser checks pass.

## Phase 3: public Careers — 2026-11-07 (historical; superseded above)

- `/esoko-next/careers/` and `/esoko-next/careers/[id]/` are dynamic Server
  Components. Original API slug IDs and numeric-ID lookup support are preserved.
  GET forms provide search, department, location and job-type filtering without
  browser JavaScript. Filter options come from actual published jobs.
- Server reads use the same `ESOKO_INTERNAL_API_BASE_URL` as Resources, with
  `cache: "no-store"` and no forwarded cookies. The existing public API and
  adapter both require `Published`; 404/closed results never use static fallback
  vacancies. API outages show an error boundary, not stale static seed data.
- ApplicationForm is a client component. Its shared pure helper sends the
  existing multipart contract to `/api/jobs/{id}/apply`: name/email, optional
  phone/cover letter, optional PDF/DOC/DOCX CV up to 5 MiB and custom answers.
  Custom answers are optional, at most 20, with a 2,000-character UI limit
  matching the backend's storage truncation. Client validation is not a substitute
  for the existing server validation. No new API or storage endpoint was added.
- The form prevents concurrent submits, preserves input on failure, requires
  HTTP 201 with the API's numeric ID/message before confirming success, and
  clears candidate fields/file after success. Its state is keyed by vacancy ID.
  It requires JavaScript for submission; the server-rendered button is disabled
  until hydration. The explicit multipart POST action prevents a default GET
  exposing candidate fields in the URL. No candidate data is stored locally.
- Detail metadata includes title, description, canonical, OG and Twitter image.
  Preview noindex remains unchanged. JobPosting JSON-LD uses supplied facts,
  without inventing salary currency, postal address or remote eligibility.
  Expired known deadlines suppress JobPosting markup. Strict date-only or
  full-month dates are supported; ambiguous text such as `Dec 2026` remains
  displayed verbatim and is not turned into a fabricated exact deadline.
- Existing backend behavior accepts applications based on Published status,
  not the displayed deadline. Past dated vacancies remain visible with a
  notice. Changing deadline enforcement requires a separate API change.
- Free-text job locations cannot establish Google's required structured postal
  address or remote-country eligibility; JobPosting markup alone is not a
  certification for Google Jobs. The preview is intentionally noindex.

### Verification

Commands:

```sh
node --test artifacts/esoko-next/tests/careers.test.mjs
pnpm --filter @workspace/esoko-next run typecheck
pnpm --filter @workspace/esoko-next run build
git diff --check
git diff --exit-code -- artifacts/esoko-website artifacts/api-server artifacts/esoko-mobile lib pnpm-lock.yaml
```

The test command uses native TypeScript stripping (Node 22.18+; Node 24 in this
workspace). All 22 tests passed. Every submission test injects a mock fetch;
none submits an application or uploads a file. Coverage includes multipart
fields, optional/custom answers, CV MIME/size boundaries, 201 confirmation,
closed-job errors, malformed/error responses and strict deadline handling.

TypeScript, production build, whitespace and protected-source checks passed.
Only this Next.js artifact was restarted. Fifteen public GET page checks passed:
nine details, landing, search-empty state, department filter, missing-job 404,
Resources landing and preview root. Detail checks confirmed metadata in initial
HTML, noindex, multipart POST action and no staff-ID fields. Eight expired
dated jobs omitted JobPosting; one job with an ambiguous deadline emitted
markup without inventing `validThrough`. Desktop landing and mobile detail
screenshots rendered correctly; browser logs reported HMR connected.

No application POST, CV upload, database connection through database tools,
database write, API restart, environment change, dependency installation,
production operation or deployment was performed. Real application creation,
object-storage persistence, HR visibility, browser submission feedback and
download permissions have **not** been verified end to end; obtain separate
approval before a test that creates records/uploads. Production runtime and
social-provider previews remain unverified.

Content to review before switchover: the public API currently publishes eight
past-dated vacancies and one role named `Test Featured Job`. No records were
changed or hidden based on those names/dates. This public Careers migration
does not complete the separate secure-account/sign-up/login work.

## Phase 4: homepage and shared navigation — 2026-11-07

The Next root now renders the existing website's homepage instead of the
migration-status placeholder. HomePage's section order and all five hero slide
records were preserved. Source-parity tests verify text, CTA destinations,
chips, statistics, slide count and the six-second interval; only image paths
are normalized for the comparison. Interactive sections reuse the original
components, adapted for Next without importing source from another artifact.
This migration does not independently substantiate marketing statistics already
present in the source website.

Shared header/footer now wrap Home, Resources and Careers. Fixed navigation
is transparent over the homepage hero and solid on other routes, with a spacer
to avoid covering content. The root provides one skip-to-content link. The
mobile menu and dropdowns have explicit controls, Escape handling and close-on-
navigation behavior. Staff links continue to the existing `/admin/login`.

`siteHref` maps migrated home/Resources/Careers paths into `/esoko-next/`,
preserving queries and hashes. Other routes stay on the existing website.
Plain anchors avoid double-prefixing and intentionally perform normal navigation.
Header/footer and a preview notice explain which sections are still on the
old website. Resource breadcrumb Home links now target the migrated root.

Contact/demo submission is **not** migrated: the contact section explains
the handoff, and demo/contact actions navigate to the existing `/#contact`.
No new contact form, demo modal, login, API route or database behavior was added.
The platform-demo mock UI is preserved as a demonstration, not a live product.
Its randomized marker geometry was made deterministic to avoid SSR hydration
mismatches. Source dead footer/social links were removed or mapped to actual
routes; unavailable documentation is explicitly marked coming soon.

The existing five hero JPEGs and Company-menu photo were resized/compressed
before writing the new copies. Logos were copied unchanged. All 19 assets
live under this artifact's `public/site-assets/`; originals are unchanged.
Source background textures and Google Fonts remain external dependencies.
Home theme/reset styles are scoped to `.esoko-home`/`.site-chrome`; Tailwind
utilities are generated without global preflight to protect Resources/Careers.

Dependencies added only to this artifact: Framer Motion, Lucide, React CountUp,
Embla React, Radix Slot, class-variance-authority, clsx, tailwind-merge, Tailwind
CSS and its PostCSS adapter. The shared catalog and other dependency importers
were preserved; a filtered frozen-lockfile install succeeded.

### Verification and limitations

- `node --test artifacts/esoko-next/tests/*.test.mjs`: 46 tests passed, including
  previous Careers tests, route mapping, source hero/section parity and the
  deterministic-marker regression check.
- TypeScript and production build passed; homepage prerenders as static content,
  Resources/Careers remain dynamic. Only the Next development workflow restarted.
- Four GET-only page checks confirmed exactly one shared header/footer,
  correct migrated/staff/contact links and retained noindex. Homepage has no
  submission forms; all five hero anchor destinations exist.
- All 19 copied image URLs returned HTTP 200 with image content types.
- Desktop homepage and mobile Resources screenshots rendered. A mobile home
  screenshot exposed the marker hydration warning; after the fix, a new capture
  and a read-only browser check had no page errors.
- The browser check blocked all non-GET/HEAD network requests. After entrance
  animations settled, the first hero heading had opacity 1. Mobile menu opened
  with aria-expanded true, Escape closed it, and clicking slide two displayed
  “Field Data / Made Simple”. Screenshot captures taken during entrance fades
  can show partially transparent hero content.
- `git diff --check` and protected-source checks passed. Existing website, API,
  mobile, database/shared-library sources and workspace catalog are unchanged.

No real form submissions, application uploads, database operations through
database tools, API restarts, environment changes or deployment occurred.
Desktop dropdown interactions, long-running autoplay/touch behavior and exhaustive
visual parity across every viewport were not fully exercised. Production
runtime, social-provider previews and site switchover remain unverified.
Company, products/sectors/solutions/pricing and admin migration remain separate.
Secure-account task work is not completed by this homepage migration.

## Phase 5: production-mode checks, centralized links and Company — 2026-11-07

### Production-mode evidence (not a deployment)

The managed Next workflow was temporarily changed through validated artifact
configuration to run `next start` on its assigned port 22619. The Express API
and all other workflows were left untouched. The original artifact configuration
was restored byte-for-byte and the workflow is back on `next dev`.

The first check found two production-only failures: resource and job detail
metadata returned HTTP 500 without `ESOKO_PUBLIC_SITE_URL`. Development permits
the preview hostname fallback; production intentionally does not. Homepage and
landing/listing pages also lacked OG metadata. A shared server metadata helper
now supplies canonical, OG and Twitter metadata for those routes.

Production-mode test commands (the non-secret public origin is process-scoped):

```sh
ESOKO_PUBLIC_SITE_URL="https://$REPLIT_DEV_DOMAIN" pnpm --filter @workspace/esoko-next run build
# Managed workflow temporarily ran:
env ESOKO_PUBLIC_SITE_URL=https://$REPLIT_DEV_DOMAIN pnpm --filter @workspace/esoko-next run start
node artifacts/esoko-next/tests/public-pages.mjs --company
```

No Replit environment variable or secret was persistently set or changed.
The preview origin here is solely for testing production-mode code locally,
not a claim that it is the published website URL. Before real publishing,
provide the correct public origin at **build and runtime** and rebuild; static
Home/Company metadata and Organization URLs embed the build origin.

All six requested routes passed under `next start`: Home, Resources landing,
Blog listing, a published Blog detail, Careers landing and a future-deadline
Published vacancy. The selected vacancy was the existing `test-featured-job`;
this does not certify that test content is suitable for public switchover.
The completed Company page also passed, for seven HTTP 200 pages with initial-
head title/description, canonical, OG/Twitter tags and noindex.

The same seven checks passed again after returning to development. Metadata
values matched the configured preview origin in both modes. Development has
HMR and a hostname fallback; production uses built bundles, requires explicit
origin configuration and has no HMR. Optimized Company hero and portrait URLs
returned HTTP 200 image responses in production mode. No JavaScript was
executed by the HTTP metadata checker.

### One route map for migrated and existing-site navigation

`src/lib/site-links.ts` now owns `SITE_ROUTES`: migrated route prefixes, preview
base and existing-site base. Company is included as migrated. All legacy-page
navigation goes through `SiteLink`, `siteHref` or the explicit existing-contact
constant produced by this map, including CMS body anchors. API/download paths
remain on the API route, not the legacy website.

Tests verify that changing the route map redirects unmigrated destinations
without editing page components. A TypeScript-AST guard rejects literal legacy
root-path native anchors outside this boundary. Contact/demo and staff links
still hand off to the original website; forms and authentication are unchanged.
This centralizes **link switchover**, not platform operations: moving an artifact
from `/esoko-next` to `/` still requires separately approved artifact/basePath
routing configuration and rebuilding. No such switchover was performed.

### Company content, rendering and image policy

`/esoko-next/company/` preserves the original `/company` route segment and hash
IDs. Source data, all eight names/titles/biographies/profile links, visible
static JSX text and section composition/order are covered by parity tests.
New asset-prefix constants and equivalent JSX apostrophe escaping are
normalized by those tests, not treated as editorial changes.

Server Components render the page shell, hero copy, About, final CTA and static
sections. Client boundaries handle parallax/reveals, in-page navigation,
timeline interactions, leadership dialogs, gallery/lightbox and story video.
The source's false active-section selection was corrected by selecting the
nearest actual section position rather than the last item in navigation order.
No Company content, names or section order was changed for that fix.

Hero, other section photos, portraits and portrait dialogs use `next/image`
with responsive sizes. Only the above-the-fold hero has priority loading.
The homepage carousel also uses responsive Next images now, with priority
reserved for its initial above-the-fold slide. Its inactive-slide raw-file
preload was removed; slide data, layout and timing remain unchanged.
All eight card portraits render lazy, with sizes/srcset and alt text containing
the exact name and role; image-error initials fallback is retained. Existing
portrait bytes were copied unchanged. Company hero/team photos were optimized
before writing local copies. Root preview noindex is retained.

Home alone now contains a top-level Organization JSON-LD script with Esoko's
name, existing logo and configured site URL. The current source evidences only
individual leadership LinkedIn profiles, not official organization profiles,
so no organization `sameAs` URLs were invented. Article publisher objects
remain part of Article schema; the standalone Organization script is not
duplicated on Company, Resources or Careers.

### Checks and remaining limitations

- 53 isolated tests passed: existing Careers/home tests, route-map and AST
  boundary checks, plus Company data/text/section-order parity and image policy.
- TypeScript, production build and `git diff --check` passed.
- Seven GET-only page checks passed under production mode and development.
- Production HTML verified eight optimized portraits with name/role alt text,
  sizes/srcset and lazy loading; hero and portrait optimizer URLs returned 200.
- Desktop Company hero and mobile leadership screenshots rendered with HMR
  connected and no browser errors. A GET/HEAD-only browser check confirmed the
  Leadership nav highlight, profile opening and Escape closing, with no errors.
- Existing website/API/mobile/shared-library sources, dependency lockfile,
  workspace catalog and final artifact registration are unchanged.

No database connection through database tools, SQL, migrations, uploads,
application submissions, API restart, production operation or publishing
occurred. The process-scoped public-origin value was removed when restoring
the development command. Generated `.next/` output remains ignored.

Live social-provider previews, all gallery/video interactions, every responsive
breakpoint and actual deployed networking remain unverified. No real
production origin or deployment has been configured/certified. Remaining public
pages, admin migration and secure-account work are still separate work.

## Phase 6: remaining public content — 2026-11-07

The complete original router inventory and launch checklist are in root
`replit.md`: 22 registered patterns plus catch-all, eight source sector slugs,
eight solution slugs, public resource aliases, a published-content snapshot and
separate embedded/authenticated form boundaries.

### Migrated routes (19 new concrete pages)

- `/products-services/`
- `/sectors/` and all eight source sector-detail slugs
- All eight `/solutions/[slug]/` pages
- `/pricing/` (unchanged enterprise quote content, not a checkout/form)

All paths remain under the preview `/esoko-next` base. Source content,
catalog fields, ordering and sections are copied rather than rewritten.
The remaining public-content prefixes now belong to the central route map.
Admin, staff login, contact/demo and application submission remain on the
existing site. The earlier Next application form and its mocked unit tests are
retained, but the form is no longer mounted on public Careers details. Apply
actions explicitly use `existingSiteHref` to reach the original role's `#apply`.

### Component and publication boundaries

Page shells, product cards, pricing and static sections are Server Components.
Client boundaries isolate sector tabs/selections, operating-context map/chips,
ecosystem/motion effects, hash scrolling and decorative hero dots. Hero dots
randomize only after mount, avoiding the source's render-time hydration mismatch.
No nonserializable icon functions cross a server-to-client props boundary:
interactive explorers import their copied catalog directly.

Sectors landing/details are dynamic server routes because customer stories
require live publication membership; fixed content is still server-rendered.
The existing public Resources endpoint supplies stories, with 60-second cached
content plus a no-store membership check. Only Published cards are displayed.
True empty results preserve the source empty state; API errors propagate rather
than being falsely presented as empty. No endpoint/backend change was needed.
Solutions prebuild their eight source slugs; unknown slugs are handled with
`notFound()` and route-specific copies of the original error text.

### Images and the source-image exception

Photographs use `next/image`, sizes and appropriate alt text (empty for purely
decorative backgrounds); priority is reserved for above-fold heroes. Eight
source sector photographs were copied and recompressed into local WebP assets
without changing their identity. The only new remote optimizer host is
`images.unsplash.com`, matching existing source content.

The source Products hero URL returned HTTP 404 upstream during verification.
Its original URL is retained as `PRODUCTS_HERO_IMAGE` for traceability, but
display and social metadata now use `PRODUCTS_HERO_DISPLAY_IMAGE`, the existing
Esoko agricultural field photograph. This is an explicit image exception, not
an exact photo-parity claim. The second source Unsplash photograph returned 200.
No original website file/photo was modified.

Dynamic CMS story thumbnails use unoptimized `next/image`: a root `/api`
image belongs to the shared proxy, not Next's local optimizer server. This
avoids rewriting those URLs into the artifact prefix or opening a broad remote
host allowlist; local sector/hero photographs are optimized normally.

### Verification

```sh
node --test artifacts/esoko-next/tests/*.test.mjs
pnpm --filter @workspace/esoko-next run typecheck
ESOKO_PUBLIC_SITE_URL="https://$REPLIT_DEV_DOMAIN" pnpm --filter @workspace/esoko-next run build
node artifacts/esoko-next/tests/public-pages.mjs --company --offering
git diff --check
git diff --exit-code -- artifacts/esoko-website artifacts/api-server artifacts/esoko-mobile lib pnpm-lock.yaml pnpm-workspace.yaml
```

- **71 database-free tests passed.** New checks compare every catalog field,
  icon, slug, image mapping, visible JSX/inline-array copy, section identity/order
  and heading order against the original source; they also cover the complete
  router documentation and original-site application handoff.

## Phase 7: public forms — 2026-11-07

This supersedes earlier form-handoff notes. Contact now renders on the homepage
at `/esoko-next/#contact`; demo requests use the new accessible
`/esoko-next/demo/` route (the source used a URL-less modal); Careers details
mount the existing client application form at `#apply`, including optional CV.
Header, floating/demo buttons, company and offering enquiry CTAs use the
central `site-links.ts` destinations. Staff login/admin remain on the old site.

### API and validation boundaries

- Client components only, no Server Actions or new backend endpoints.
- Contact JSON -> `/api/contact`; demo JSON -> `/api/demo-requests`;
  application FormData -> `/api/jobs/:id/apply`. Do not manually set a multipart
  Content-Type: the browser supplies its boundary.
- `public-forms.ts` mirrors existing API Zod rules with the same catalog version
  (3.25.76), including server maximum lengths. A VM-based parity test evaluates
  the schemas with registration/DB imports stubbed; it never invokes handlers.
- Country/use-case labels/order match the original demo modal. Name/email are
  required for applications; CV remains optional, PDF/DOC/DOCX by MIME, max
  5 MiB; custom answer limits remain 20 answers / 2,000 characters.
- Errors retain entered values/CV; pending controls plus an in-flight guard
  prevent accidental double clicks. Contact/demo success displays API message
  and reference ID; application preserves its existing confirmation behavior.
  Submit is disabled until hydration. No API duplication, new anti-spam
  mechanism, auth/session changes or staff-account work is included.
- Current handlers insert their corresponding rows. Applications upload a
  supplied CV before insertion. No email/notification/audit-log call was found
  in these handlers; ordinary request/error logging remains. Public submission
  rate limiting, CAPTCHA and file-content scanning are not certified.

### Verification actually performed

```sh
pnpm --filter @workspace/esoko-next install --frozen-lockfile --offline --ignore-scripts
node --test artifacts/esoko-next/tests/*.test.mjs
ESOKO_PUBLIC_SITE_URL="https://$REPLIT_DEV_DOMAIN" pnpm --filter @workspace/esoko-next run build
pnpm --filter @workspace/esoko-next run typecheck
node artifacts/esoko-next/tests/forms-browser.mjs --browser=<installed-chromium-executable>
node artifacts/esoko-next/tests/public-pages.mjs --forms
git diff --check
```

- 82 unit/parity tests passed; typecheck and production build passed.
- Seven development routes returned HTTP 200 with raw-HTML metadata, canonical
  URLs and preview noindex, including the demo page.
- `forms-browser.mjs` uses the existing workspace Playwright test dependency,
  this development preview and a fresh context with service workers blocked.
  Every non-GET/HEAD is intercepted: only recognized form POSTs receive local
  mock responses; all other writes are aborted. No API modules are imported.
- The browser pass verified blank/invalid email, mocked 400/500/network and
  malformed success responses, value retention, pending/double-submit guard
  and success/reset for contact/demo; required application fields, rejected
  MIME and >5 MiB files, error/CV retention and multipart success for Careers.
- Exactly 15 POSTs were mocked/aborted locally; zero HTTP writes were forwarded.
  Reference IDs 900101–900103 are synthetic, **not database records**.
- Mobile demo and the original Products hero were visually inspected.
- The inherited application helper unnecessarily required a dot in the email
  domain. It now matches the original native type=email pattern, including
  single-label domains; a targeted regression test covers that parity.
- The only original-site edit imports/uses existing `sector-agriculture.webp`
  for the Products hero. API/database/mobile/shared package source is unchanged.
  The lockfile addition is only Next's Zod importer; unrelated peer
  re-resolutions from the package manager were excluded.

The process-scoped build origin above is a development-preview value, not a
published/canonical production domain or saved environment change. A
production-mode HTTP/`next start` pass was not run again in Phase 7.

### Approved development submissions and remaining limits

On 2026-11-07, the user approved one real TEST contact, demo request and
application using `test@example.com`, with a small dummy PDF. All three returned
201 on their first attempt and displayed the expected success state. The
690-byte PDF followed the existing upload-before-insert path. Actual response
IDs and details are recorded centrally under Development test data in `replit.md`.

The user explicitly wants the TEST records and CV retained in development.
Do not prepare deletion code or a cleanup procedure. Further submissions or
retries need separate approval. No schema/API changes or production operations
were performed. Real persistence responses and UI success were verified, not
CV download, failure compensation or production operation. The orphaned-upload
fix is a separate pre-launch follow-up, not implemented here.

`replit.md` contains the requested **proposal only** for Next at `/` and Vite
staff/admin at `/staff/`, including root-API routing, asset/route-map changes,
cookie/session implications, config validation, launch gates and rollback.
No base-path, registration, environment, authentication or production changes
from that proposal have been implemented. Preview noindex remains enabled.
- **TypeScript and production build passed.**
- The Next workflow alone was temporarily switched through validated artifact
  configuration to `next start` on port 22619, with a process-scoped preview
  public origin. **26 HTTP 200 pages** passed initial-HTML title/description,
  OG/Twitter, canonical, homepage-only Organization and noindex checks: all
  19 new pages plus seven prior pages. Titles were distinct across the new pages.
- **Two unknown-slug 404 cases passed**, including source error copy/noindex.
- After correcting the unavailable source hero, the production build passed
  again; the affected Products page, corrected OG URL and optimized hero were
  separately rechecked as HTTP 200.
- A GET/HEAD-only browser check passed both sector tabs, all eight selections
  and detail links, and context chip/map state, with no JavaScript errors.
- The exact original artifact configuration was restored; the workflow runs
  `next dev` again. The same 26-page metadata checks and two 404 checks passed
  again in development. No API workflow was restarted.

Generated output is ignored `.next/`/TypeScript cache plus the eight intentional
application WebP assets. No dependency/lockfile, API, original-site, database,
mobile or shared-library changes; no database tools, SQL, migrations, real form
submissions, persistent environment/secret changes or publication were used.

Next regenerated `next-env.d.ts` when development resumed: its two route/root-
parameter declaration references now point to `.next/dev/types/` instead of
`.next/types/`. This generated change is confined to the Next artifact; no
shared database/API declarations were refreshed.

These are local production-mode checks, not production deployment or recovery
certification. All original content claims/dates are preserved, not newly
verified (including Products' dated “18 yrs / Trusted Since 2006” wording).
Visual checks are representative, not exhaustive screenshot parity; the
auth/admin journey, all external application links, deployed networking and
every responsive/keyboard combination are not certified. Launch remains gated
by the root checklist, especially isolated recovery and secure accounts.
