# API startup probe and cold-start review

Reviewed 2026-11-29 for the approved pre-Careers reliability work.

## Probe target

The existing artifact configuration already specifies:

```toml
[services.production.health.startup]
path = "/api/healthz"
```

The API implements `/healthz` under its `/api` router. No target edit was needed
or made. A permanent no-network regression check now verifies the configured
target and existing route:

```sh
python3 artifacts/api-server/tests/health-probe-config.test.py
```

It passes. Do not report that `/api` was changed to `/api/healthz` in this patch.
The platform's generic warm-up log messages targeting artifact path prefixes
are distinct from this configured startup check; changing an already-correct
startup path cannot be claimed to eliminate those messages.

## Timing recommendation

The previous read-only investigation showed a roughly three-second startup
window, followed by working health responses. Next already has its own startup
path `/esoko-next/`; mobile uses its landing path by default. No explicit timing
overrides are present in the inspected artifact configurations.

The official publishing troubleshooting guidance retrieved for this review
warned that startup responses exceeding five seconds can time out; it did not
document artifact-level initial-delay/retry tuning fields. Do not invent
unsupported TOML properties, application sleeps, or blanket readiness success.

**Recommendation:** leave timing unchanged for this patch. Collect repeated
cold-start durations and distinguish route-prefix warm-up logging from genuine
failed readiness before proposing a numeric adjustment. Any future timing
change requires the user's approval before application.

No probe timing, API route contract, API listener, environment variable,
production deployment, database, or authentication change was made.
