# Review-only Careers schema candidate

See `docs/proposals/careers-migration-preparation-review.md` at the workspace
root for the approval boundary and verification report.

This folder is outside the active migration journal. Its SQL ends in
`.sql.proposed`, and its declarations live outside the active schema barrel.
Do not add an automatic execution hook, run `push`, import the proposed tables
into application startup, or register this candidate before separate approval.

From the workspace root, using the existing TypeScript runner:

```sh
artifacts/esoko-next/node_modules/.bin/tsx lib/db/proposals/careers-intake/generate.ts
artifacts/esoko-next/node_modules/.bin/tsx --test lib/db/proposals/careers-intake/review.test.ts
pnpm exec tsc --build lib/db --pretty false
```

Generation reads schema declarations and writes only the candidate file in
this directory. It uses no database connection or credentials. The tests use
Drizzle metadata and local files, not an application or database server.
They are not a substitute for separately approved migration execution and
later functional submission tests.
