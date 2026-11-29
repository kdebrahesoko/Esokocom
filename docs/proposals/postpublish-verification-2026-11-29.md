# Published-site verification — 29 November 2026

Read-only investigation of https://esokocom.replit.app, a public Autoscale
deployment. No configuration changes, SQL, database queries, application
submissions, emails or security probes were performed.

## Result

**Main website and API respond normally. Native mobile delivery is not yet
verified healthy: valid platform manifests and advertised launch bundles
return 404. Startup probe alerts occurred, but were transient in the reviewed
window, not continuing failures.**

## Deployment and startup evidence

The investigation identified successful revision
`90d59f50-e9d6-4823-b357-8db9cf8a405b`, created at
2026-11-29 07:42:55.954 UTC and updated at 07:46:49.792 UTC.
All times below are UTC, which also matches Iceland's local time.

| Time | Evidence |
| --- | --- |
| 07:46:25 | Services began starting |
| 07:46:25–07:46:29 | Initial generic-prefix probe 500s/timeouts for API, Next.js and mobile |
| 07:46:26 | Mobile logged that its static server was serving |
| 07:46:27 | API logged database readiness and listener startup; Next.js logged ready in 459 ms |
| 07:46:28 | `/api/healthz` returned 200 in 6 ms |
| 07:46:30 | `/api/healthz` returned 200 in 1 ms |
| 07:46:38 | Deployment success was logged |
| Approximately 08:25 | Current API and main-page requests returned 200 |

The configured API startup target is `/api/healthz`, not the generic `/api`
prefix. The latter has no root handler and `/api/` returned 404 during current
checks. It should not be used as an API health endpoint.

The queried logs through 08:25:02 showed no post-start health-check failures.
Startup-latency telemetry had no samples. This supports startup-only alerts
in the inspected window; it is not a guarantee against future cold-start
alerts. No readiness timing change was applied. There is insufficient evidence
for an exact new delay/retry value; any such change still requires a proposal.

## Normal public requests

| Request | Result |
| --- | --- |
| `/api/healthz` | 200, `{"status":"ok"}` |
| `/esoko-next/` | 200 |
| `/esoko-next/careers/` | 200; also visually checked in a public screenshot |
| `/esoko-next/resources/` | 200 |
| Referenced Next.js logo and CSS | 200 |
| `/mobile/` without Expo headers | 200 landing page |
| `/mobile/manifest`, `Expo-Platform: ios` | 404, HTML `Not Found` |
| `/mobile/manifest`, `Expo-Platform: android` | 404, HTML `Not Found` |
| `/mobile/`, each valid Expo platform header | 404 |
| Advertised iOS launch bundle | 404, HTML `Not Found` |
| Advertised Android launch bundle | 404, HTML `Not Found` |

These were ordinary unauthenticated GETs. The mobile protocol was checked
against the actual server implementation: platform selection uses the
`Expo-Platform` header, not a query parameter.

The build reported generated manifests, iOS/Android bundles and 63 copied
assets, with advertised launch paths:

```text
/mobile/1795938190710-257/_expo/static/js/ios/bundle.js
/mobile/1795938190710-257/_expo/static/js/android/bundle.js
```

Successful build output and a successful landing page do not establish that
the native application can fetch its required manifest and bundle.

## Open mobile issue and proposed next step

The fault domain is public mobile-prefix routing/BASE_PATH handling or
availability of the generated static-build tree in the running deployment.
The available evidence does not distinguish them, and does not establish that
the containment hardening itself caused the 404s.

The mobile process logs startup but not individual requests. A focused
deployment-log query around the repeated checks returned no entries, so those
logs cannot establish whether the public router forwarded each request to
the mobile process.

Proposed investigation, before any further mobile publishing claim:

1. Reproduce the same valid platform-header manifest and advertised bundle
   requests against an isolated local production build, using ordinary paths
   only and retaining all containment checks.
2. Verify the generated files and exact runtime directory are included in the
   deployed service output; compare platform routing and forwarded BASE_PATH.
3. Fix the demonstrated routing or packaging cause, add a production-serving
   regression covering successful manifest and launch-bundle delivery, then
   ask the user to republish and repeat only these normal public checks.

No such fix or extra deployment was performed during this review. Careers
work was limited to the separate schema/SQL review document.
