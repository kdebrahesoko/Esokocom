# Mobile static-server boundary assessment

Assessment date: 2026-11-29. Task #152 was an archived suggestion when inspected;
no completed assessment was found in the task or targeted project searches.
This report records assessment only, not remediation or task completion.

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
