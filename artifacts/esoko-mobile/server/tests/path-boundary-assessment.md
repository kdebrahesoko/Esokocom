# Mobile static-server boundary assessment

Assessment date: 2026-11-29. Task #152 was an archived suggestion when inspected;
no completed assessment was found in the task or targeted project searches.
This report records assessment only, not remediation or task completion.

**Historical assessment:** The findings below describe the pre-hardening
server. See the hardening verification section at the end for the subsequent
approved fix; the permanent tests now assert rejection rather than exposure.

## Method and results

`node --test artifacts/esoko-mobile/server/tests/path-boundary-assessment.cjs`
passed all nine characterization tests. The tests load the unchanged server
source in a VM, use a fresh synthetic filesystem tree, and capture its HTTP
handler without opening a socket. All canaries are test-created strings.
Fixtures are removed afterwards. No database, external requests, private
application files, environment secrets or production exploitation are involved.

- Normal assets and iOS/Android manifests work at root and `/mobile`.
- The request handler permits only exact `ios` and `android` platform headers.
  Tested traversal headers cannot reach the otherwise unsafe manifest helper.
  Direct helper invocation with `../outside` does read a synthetic outside
  manifest; that invocation is not reachable through the tested HTTP handler.
- Tested raw, encoded, double-encoded and backslash path variants do not expose
  sibling/outside canaries. WHATWG URL normalization and the current lack of
  percent-decoding matter; this is not proof for every future gateway transform.
- The lexical `startsWith(STATIC_ROOT)` check is insufficient in isolation:
  sibling names share that prefix. Tested requests did not exploit this because
  earlier normalization prevented reaching the sibling canary.
- A static-root symlink pointing outside the root **does** return the outside
  synthetic file through the request handler. This is a confirmed conditional
  containment weakness, not evidence of deployed file exposure.

Nine passing tests do not mean nine security fixes: two tests deliberately
characterize unsafe helper/symlink behavior. No server code was changed.

## Exploitability and proposed hardening

No arbitrary remote file read was demonstrated using only the tested URL/header
inputs. Symlink exposure requires an existing attacker-influenced or accidental
link inside the published asset tree. Presence/control of such links in the
deployed build was not assessed; do not label production exploited or safe.

Recommended separately approved change: preserve public asset/manifest behavior,
allowlist platforms inside the manifest helper, use separator-aware relative-path
containment and realpath containment for existing files, and reject symlink
escapes. Define malformed URL/encoding handling without adding an accidental
second decoding pass. Retest regular assets, prefix collisions, encodings and
symlinks using only fixtures. Convert the symlink characterization to an
expected rejection after remediation.

## Approved hardening verification — 2026-11-29

Implemented realpath containment for assets and manifests, separator-aware
relative-path boundaries, and the manifest helper's internal platform allowlist.
Reads use the canonical file path. Missing files, broken links and directories
fail without exposing filesystem paths. The deployment asset tree must remain
trusted and immutable at runtime; this is not a general-purpose upload server
or a claim of protection against an attacker concurrently rewriting files.

All original nine cases remain as permanent regressions, with unsafe-behavior
assertions changed to require rejection. Three additional cases cover file and
directory symlink escapes, permitted in-root links, manifest symlink escapes,
and missing/directory/broken-link responses. All **12 passed**. Both the default
mobile test command and `test:server` run these tests.

Completed verification:
- Mobile: 12 server regressions and 6 application unit tests passed.
- API: 388 isolated/mocked unit tests passed; the real-database resource
  integration suite was deliberately excluded.
- Next: 212 source/mocked tests passed, plus 38 assistant unit tests passed with
  the existing `tsx` runner (no real model requests).
- Configuration: 1 API health-probe and 4 Next API-routing checks passed.
- Production builds passed for API, Next, mobile (iOS/Android bundles and
  manifests), legacy website and component sandbox.
- API, mobile and Next typechecks passed. API required compiling existing shared
  TypeScript references first; that emits build output, not database operations.
- Managed Next/mobile/sandbox previews were restored; the Careers screenshot
  rendered successfully without browser errors.

Invocation corrections: Next source tests must run from the workspace root;
the assistant's TypeScript imports require the existing `tsx` runner rather
than native Node strip-only/transform-only loading. Initial broad runner
attempts failed on cwd/loader setup, not on changed application assertions.
The mobile build initially failed because the component preview held port 8081;
temporarily stopping it allowed a clean build, then it was restored. Vite builds
required their configured PORT/BASE_PATH values.

The existing legacy visual-baseline workflow remains failed (two historical
snapshot differences); it was not rerun or rebaselined for this server change.
Browser form suites and real-database integration tests were not run, to avoid
submissions and database writes. Therefore this is not an assertion that every
project test suite is green.

No server deployment, live security probes, database changes, migrations,
email, dependency-version changes or Careers implementation were performed.
The hardening takes effect in production only after the user republishes.
