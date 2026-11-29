---
name: Workspace verification environment
description: Build-time port conflicts and test-runner boundaries that can produce false failures.
---

Coordinate mobile production builds with the component preview service rather
than changing product listener ports to work around a local build conflict.

**Why:** The build's Metro process needs the same workspace port as the running
component preview service. A failed non-interactive port prompt can leave the
build waiting for a server it never started.

**How to apply:** Temporarily stop the managed component preview workflow for a
mobile production build when necessary, and restore it once Metro exits.
Distinguish such local orchestration failures from deployed mobile failures.

Use the appropriate existing test runner before attributing broad suite failures
to application changes.

**Why:** Next source tests assume the workspace root, while assistant tests
import TypeScript with syntax and extensionless imports that native Node
strip-only/transform-only execution cannot fully load.

**How to apply:** Run source tests from the workspace root and assistant tests
with the workspace's existing TypeScript-aware runner. Compilation of shared
TypeScript references is not permission to execute migrations or DB integration
tests; keep write-capable integration suites excluded when DB changes are barred.

Modules that Next source tests import directly must not use extensionless
runtime imports (type-only imports are fine). The Next tsconfig now allows
`.ts` import extensions, so write `from "./locales.ts"` where a test-imported
module needs a runtime import.

**Why:** Native Node type stripping cannot resolve `./module` without an
extension; several source tests silently broke when an extensionless import
was added to a shared module.

**How to apply:** Run the full source suite after touching any module that
tests import (site-links, i18n paths/locales, weather parse/locations).
Assistant tests still need tsx (`esoko-website/node_modules/.bin/tsx --test`).

When replacing a public image at the same URL, clear the Next image cache
before judging screenshots; the optimizer otherwise keeps serving the old file.
Production `next build` for esoko-next needs ESOKO_PUBLIC_SITE_URL set.
