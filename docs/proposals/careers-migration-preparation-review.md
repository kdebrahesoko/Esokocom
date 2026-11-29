# Careers migration candidate: ready for review, not applied

Prepared 29 November 2026 after approval of the combined website/external
application design.

## What was built

- Review-only Drizzle definitions for the approved eight tables, split into
  focused files under `lib/db/src/proposals/careers/`.
- An offline generator and an exact SQL candidate at
  `lib/db/proposals/careers-intake/careers-intake.sql.proposed`.
- Thirteen database-free schema, isolation, generation and safety tests.
- Recorded hashes of all existing migration SQL, snapshots and the journal,
  with a regression check that they remain unchanged.

The candidate is **not registered in the active migration journal**. The new
definitions are **not exported by the active schema**, and the existing Drizzle
configuration, application startup, build commands and deployment configuration
are unchanged. No schema push or migration runner was invoked.

## Exact proposed database additions

| Table | Purpose |
| --- | --- |
| `careers_cms_vacancies` | Automatically registered CMS role identity and optional external link |
| `careers_intake_applications` | Native vacancy and general applications |
| `careers_intake_notes` | Protected HR notes for new applications |
| `careers_intake_files` | Private file ownership, validation and attachment metadata |
| `careers_talent_memberships` | Separate opt-in talent membership |
| `careers_talent_consent_events` | Talent consent and withdrawal evidence |
| `careers_intake_requests` | Idempotency and recovery |
| `careers_intake_outbox` | Notification retry state |

The generator emits 27 schema statements: eight new tables, nine foreign-key
additions **on those new tables**, and ten indexes. It reuses the existing
`application_stage` enum without changing it. Existing jobs, applications,
users, sessions, migration history and their definitions remain untouched by
the candidate.

The SQL also wraps these operations in a transaction with local lock/statement
timeouts and a local public search path. The checksum below identifies the
**SQL file**, not a database backup or recovery point:

`93372e9acd33bac595a8e8f96cda796a8fec3aa5d429a7f326f4d5598c3604a2`

### Differences from the hand-written design SQL

There is no intended change to columns, types, nullability or business rules.
The generated form:

- assigns explicit names to previously unnamed checks and foreign keys;
- renders `timestamptz` as `timestamp with time zone`;
- makes identity sequence options explicit;
- emits foreign keys as separate `ALTER TABLE ... ADD CONSTRAINT` statements
  against the new tables, after creating them;
- uses quoted table names with an explicit transaction-local public search
  path rather than repeating `public.` on every created table.

The safety check rejects operations on existing tables, enum changes, DML,
ownership changes and destructive operations. This is a source-generated
candidate, **not a complete introspected development-to-production diff**.

## Read-only development checks

Only schema metadata was queried:

- None of the eight proposed table names currently exists in public.
- Existing `users.id`, `jobs.id`, `applications.id`, `applications.job_id`,
  `sessions.id` and `sessions.user_id` are non-null integers.
- The existing application-stage enum matches the source and contains `New`.

No applicant records, CVs, session tokens, passwords or other personal data
were inspected. No production database query was needed.

## Verification results

- **13/13 database-free tests passed.**
- Database package TypeScript build passed.
- SQL regenerated identically to the checked-in candidate.
- All existing table and enum snapshots were equal before and after adding
  the proposed definitions to the offline generator input.
- All seven existing migration/history file hashes matched the recorded
  baseline.
- The generated column sets, types and nullability matched the approved design
  SQL. Additional tests covered source uniqueness, optional external URLs,
  role/general targets, validated file metadata, 5 MB limits, talent consent,
  restricted deletion, idempotency and notification targets.
- Active schema exports, configuration and migration journal remained isolated
  from the proposal.
- Whitespace/diff checks passed.

These tests do not execute SQL or demonstrate durable application submission,
runtime authorization, file-content inspection, email delivery, cleanup or
cross-table transactional behavior. Those remain implementation requirements.
No API startup/restart was used as a read-only test, since startup also runs
existing application services capable of writes.

## Next approval boundary

**No database changes were made.**

Before applying this exact candidate to development:

1. Confirm supported development checkpoint/database recovery coverage. No
   recovery point has been verified by this preparation, and no custom dump
   or backup database was created.
2. Complete the pre-execution schema/collision review and separately approve
   the exact development SQL. Approval of the design or this document does
   not itself execute it.
3. Promote the reviewed definitions and candidate through the approved normal
   development workflow, preserving historical migration files. Verify
   existing data remains unchanged.
4. Implement native application forms, private upload validation, vacancy
   revalidation, legacy-route cutover and protected HR pipeline support.
   Preserve optional external application links alongside native intake.
5. Resolve CMS immutable-identity confirmation, email provider/test inbox,
   privacy and retention settings before their related activation or tests.
   Real HR email remains off.
6. Complete functional verification and stop with a preproduction change list.
   Only the user republishes; production schema changes use Publish review.

**Applicants cannot submit through the proposed native flow yet.** The current
Careers page and its existing external-link behavior have not changed in this
migration-preparation step.
