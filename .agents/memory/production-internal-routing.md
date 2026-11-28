---
name: Production internal routing
description: Workspace loopback gateway availability differs from the published multi-artifact container.
---

Do not assume that the workspace's loopback port-80 preview gateway exists
inside the published multi-artifact container. Production server-to-server
requests must target the backend's verified assigned listener instead.

**Why:** A production Resources failure returned `ECONNREFUSED` on loopback port
80 even though the identical setting worked in a local optimized Next server.
The public API itself was healthy; the internal fetch destination was wrong.

**How to apply:** Compare actual production runtime logs and artifact listener
configuration before changing API fetches. Keep development and production
addresses environment-specific, and validate production overrides against the
backend's assigned port. A local production build cannot by itself reproduce
or certify the deployment's network topology.
