# Careers intake: schema and SQL for review

> **Superseded draft:** the user subsequently requested both automatic
> role applications and external links. Review
> [the hybrid intake replacement](careers-hybrid-intake-review.md) instead.
> Do not execute this SQL or combine it with the replacement. This document
> is retained only as historical design context.

**Status: proposal only — not executed.** Prepared 29 November 2026.

This is the proposed additive database design for the existing Careers upgrade.
It is not a migration file, is not imported by the application, and must not be
placed in a migration runner or a publishing/startup command.

### Review refinements

This revision adds explicit requirements for immutable mapping history, closure
of the legacy public submission bypass, and approver-account deletion. These
are proposed implementation and operational safeguards, not implemented
features. The eight-table SQL block below is unchanged; it does not enforce
all of these behaviors by itself.

## Approval boundary

Approval of this document would approve the design, not SQL execution.
The next stage would prepare matching Drizzle definitions and a development
migration diff for separate review. Before execution, verify actual database
metadata read-only against this source-based proposal. No database was connected
to or queried to prepare it.

For the Replit-managed database, production changes belong to the normal
Publish schema-diff flow after separately approved development changes. Do not
paste this SQL into a production console. No tables, users, ownership, grants,
existing records, job IDs or application stages are changed here.

## Existing records preserved

The current source defines `jobs(id integer primary key)`,
`applications(id integer primary key, job_id integer not null, name, email,
phone, cover_letter, cv_file_url, answers, stage, created_at)` and
`users(id integer primary key)`.

This proposal leaves those tables, their sequences, enum values, timestamps,
foreign keys, legacy CV references and all historical applications untouched.
In particular, it does not change the existing `applications.job_id` serial
default or make that column nullable. New intake must explicitly supply a
server-validated internal job ID.

New vacancy applications continue to enter the existing HR application
pipeline; their additional fields live in a one-to-one extension. General
applications are separate, not assigned to a fabricated vacancy. The HR UI
will need a dedicated general-intake view.

## Applicant fields

| Field | Proposed validation and storage |
| --- | --- |
| Full name | Required, 2–150 characters; existing application `name` or general record |
| Email | Required, up to 254 characters; validated and normalized by server |
| Phone | Required, country code, up to 32 characters; existing `phone` or general record |
| City/town and country | Required; country is uppercase ISO 3166-1 alpha-2 validated against a server allowlist |
| LinkedIn/portfolio | Optional HTTPS URL, up to 2,048 characters; no embedded credentials |
| Position | Server-resolved from verified CMS-to-HR mapping, never editable authority |
| CV | Required PDF, DOC or DOCX, up to 5 MiB; private, validated, malware scanned |
| Cover letter | Optional text up to 10,000 characters OR one private PDF/DOC/DOCX up to 5 MiB |
| Role questions | Only questions belonging to the approved mapped internal role |
| Privacy acknowledgement | Required and initially unchecked; server records notice version and time |
| Future-role contact | Separate optional unchecked opt-in; separate talent membership and consent event |

No standard request for date of birth, ID numbers, banking information,
religion, marital status or sensitive demographic information.

## Eight proposed tables

| Table | Purpose |
| --- | --- |
| `careers_vacancy_mappings` | Approved immutable CMS identity to an existing internal HR job |
| `careers_application_details` | New vacancy application's location, mapping snapshot and privacy acknowledgement |
| `careers_general_applications` | Standalone general CV submission, separate from vacancy applications |
| `careers_private_files` | Private upload ownership, purpose, scan/lifecycle status and attachment target |
| `careers_talent_memberships` | Separate future-role contact membership, including withdrawal |
| `careers_talent_consent_events` | Append-only opt-in/withdrawal evidence for talent membership |
| `careers_submission_requests` | Durable idempotency and recovery state, without raw request bodies |
| `careers_notification_outbox` | Durable minimal HR notification retries, independent of successful intake |

### Vacancy mapping rules

- A source is `(source_workspace, source_environment, cms_entry_id)`.
  `cms_entry_id` must be immutable; the present adapter exposes a slug, which
  is **not** an approved substitute. The CMS identity contract is still a
  prerequisite. This proposal does not claim a particular payload field is stable.
- One active mapping per source identity, and one active mapping per internal
  HR job across all sources. Archived mappings remain for application history.
- Mappings start disabled and require an HR approver and approval timestamp.
  Role authorization is enforced by the server, not inferred from the user FK.
- Approval review fields capture title, location, employment type, public slug
  and parsed closing time. NULL closing time means explicitly reviewed as no
  deadline, not "failed to parse." Invalid/ambiguous dates block intake.
- Re-fetch published CMS content and verify the mapping, internal Published
  job, metadata and the earlier closing time immediately before acceptance.
  Do not trust browser-supplied job IDs or stale browser content.
- A material metadata change requires disabling and re-reviewing the mapping.
  Preserve snapshots on accepted applications.
- The source workspace, source environment, immutable CMS entry ID and
  internal HR job ID form a mapping's permanent association. Do not edit those
  four fields after creation, even while the mapping is disabled. To correct
  or replace an association, disable the old row and create a new disabled row
  requiring fresh HR approval. Never repoint an old row to another vacancy.
- Accepted applications retain their original mapping row. Their server-owned
  vacancy snapshot must include the source workspace/environment, immutable
  CMS entry ID, internal HR job ID, reviewed public metadata and approval time,
  so later re-review of display metadata cannot rewrite application history.
  No applicant-supplied snapshot is accepted.
- Mapping changes and submission finalization must use the same row-locking
  discipline. A replacement cannot accept intake until its fresh approval
  and active-uniqueness checks succeed. Concurrent replacement/finalization
  must never attach an application to a different job.
- Unmapped jobs retain a validated existing external application destination,
  clearly labelled, or show applications unavailable. Never guess a pairing.
- No real mappings or test records are inserted by the proposed SQL.

### Closing the legacy public submission bypass

The existing `POST /api/jobs/:id/apply` accepts an internal numeric ID or slug.
Adding a new form or a new endpoint alone would leave that older public path
available without the new mapping, required CV, privacy and scanning checks.

The proposed cutover is to retire that public POST path when native intake is
activated. It must return **410 Gone before multipart parsing, upload URL
creation, storage writes or database writes**. It must not redirect or forward
an old payload into a guessed CMS mapping.

Inventory current first-party callers before cutover and move the intended
public form to the validated native intake service. Existing authenticated HR
reading, notes, stages and authorized legacy CV downloads remain unaffected.
Any separately required staff submission workflow needs an explicitly
authorized design and must not become an anonymous fallback.

All new public vacancy and general-intake finalization routes must call the
same validation/acceptance service for their applicable rules. Do not
substitute a client-supplied "validated" flag, job ID, file status or mapping ID.
Hiding the old form, changing links, origin checks alone or rate limiting the
old handler does not close this bypass.

Deployment must not expose a window where the new native form is active while
the old unprotected public POST still accepts submissions. A rollback disables
native intake and retains only separately validated external destinations; it
must not reactivate the retired anonymous handler.

### Staff deactivation and deletion

The proposed `approved_by ... ON DELETE SET NULL` foreign key and the
`careers_mapping_approval` CHECK work together as follows:

- An enabled mapping cannot lose its approver. A physical deletion of that
  staff record would attempt to clear the foreign key and therefore fail the
  CHECK. This is an intentional fail-closed behavior, not an automatic mapping
  disablement.
- Prefer normal account deactivation where appropriate: the user record and
  historical approval identity remain. Approval authority is checked when
  approving/reapproving; deactivation alone does not erase a past approval.
  HR may separately disable mappings if that approval should be revoked.
- Before an authorized physical deletion, enumerate mappings approved by that
  staff member, lock the affected rows and disable them or have an authorized
  HR staff member explicitly review and reapprove them. Recheck under the
  deletion transaction; unresolved enabled mappings must block deletion.
- If a disabled mapping loses its approver through deletion, its approval
  timestamp and accepted-application snapshots remain, but it cannot be
  re-enabled without a new valid approver and explicit review.
- Return a clear administrative conflict rather than silently deleting,
  silently transferring approval, clearing application history or retrying
  around the constraint. Do not add a cascade or trigger as a workaround.

These new foreign keys introduce deletion dependencies on existing users,
jobs and applications. They do not change the existing tables' definitions,
but the administrative deletion flow must handle those dependencies before
rollout. Ordinary account deactivation and HR pipeline updates are not deletes.

## Exact proposed PostgreSQL SQL

This is hand-authored, source-reviewed SQL, **not** a generated or
database-validated migration. A future generated diff must match it or return
for review. Names are deliberately not guarded with `IF NOT EXISTS`: a collision
must stop for investigation rather than silently accept an incompatible table.

```sql
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

CREATE TABLE public.careers_vacancy_mappings (
  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  source_workspace varchar(100) NOT NULL,
  source_environment varchar(100) NOT NULL,
  cms_entry_id varchar(255) NOT NULL,
  hr_job_id integer NOT NULL REFERENCES public.jobs(id) ON DELETE RESTRICT,
  enabled boolean NOT NULL DEFAULT false,
  approved_by integer REFERENCES public.users(id) ON DELETE SET NULL,
  approved_at timestamptz,
  reviewed_slug varchar(200) NOT NULL,
  reviewed_title varchar(300) NOT NULL,
  reviewed_location varchar(300) NOT NULL,
  reviewed_employment_type varchar(100) NOT NULL,
  reviewed_closing_at timestamptz,
  reviewed_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT careers_mapping_identity_nonempty CHECK (
    length(btrim(source_workspace)) > 0
    AND length(btrim(source_environment)) > 0
    AND length(btrim(cms_entry_id)) > 0
  ),
  CONSTRAINT careers_mapping_approval CHECK (
    NOT enabled OR (approved_by IS NOT NULL AND approved_at IS NOT NULL)
  )
);
CREATE UNIQUE INDEX careers_mapping_active_source_uq
  ON public.careers_vacancy_mappings
    (source_workspace, source_environment, cms_entry_id) WHERE enabled;
CREATE UNIQUE INDEX careers_mapping_active_hr_job_uq
  ON public.careers_vacancy_mappings (hr_job_id) WHERE enabled;

CREATE TABLE public.careers_application_details (
  application_id integer PRIMARY KEY
    REFERENCES public.applications(id) ON DELETE RESTRICT,
  mapping_id integer NOT NULL
    REFERENCES public.careers_vacancy_mappings(id) ON DELETE RESTRICT,
  city varchar(150) NOT NULL CHECK (length(btrim(city)) > 0),
  country_code varchar(2) NOT NULL CHECK (country_code ~ '^[A-Z]{2}$'),
  portfolio_url varchar(2048),
  privacy_notice_version varchar(100) NOT NULL
    CHECK (length(btrim(privacy_notice_version)) > 0),
  privacy_acknowledged_at timestamptz NOT NULL,
  vacancy_snapshot jsonb NOT NULL
    CHECK (jsonb_typeof(vacancy_snapshot) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX careers_details_mapping_idx
  ON public.careers_application_details (mapping_id);

CREATE TABLE public.careers_general_applications (
  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  name varchar(150) NOT NULL CHECK (length(btrim(name)) >= 2),
  email varchar(254) NOT NULL CHECK (length(btrim(email)) > 0),
  phone varchar(32) NOT NULL CHECK (length(btrim(phone)) > 0),
  city varchar(150) NOT NULL CHECK (length(btrim(city)) > 0),
  country_code varchar(2) NOT NULL CHECK (country_code ~ '^[A-Z]{2}$'),
  portfolio_url varchar(2048),
  role_interests varchar(1000),
  cover_letter varchar(10000),
  stage varchar(20) NOT NULL DEFAULT 'New'
    CHECK (stage IN ('New', 'Review', 'Contacted', 'Closed', 'Withdrawn')),
  privacy_notice_version varchar(100) NOT NULL
    CHECK (length(btrim(privacy_notice_version)) > 0),
  privacy_acknowledged_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX careers_general_stage_created_idx
  ON public.careers_general_applications (stage, created_at);

CREATE TABLE public.careers_private_files (
  id uuid PRIMARY KEY,
  owner_token_hash varchar(64) NOT NULL
    CHECK (owner_token_hash ~ '^[0-9a-f]{64}$'),
  application_id integer REFERENCES public.applications(id) ON DELETE RESTRICT,
  general_application_id integer
    REFERENCES public.careers_general_applications(id) ON DELETE RESTRICT,
  purpose varchar(20) NOT NULL CHECK (purpose IN ('cv', 'cover_letter')),
  private_object_key varchar(1024) NOT NULL UNIQUE
    CHECK (length(btrim(private_object_key)) > 0),
  original_filename varchar(255) NOT NULL,
  validated_mime varchar(150),
  byte_size integer CHECK (byte_size BETWEEN 1 AND 5242880),
  sha256 varchar(64) CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  scan_status varchar(20) NOT NULL DEFAULT 'pending'
    CHECK (scan_status IN ('pending', 'clean', 'rejected', 'error')),
  lifecycle varchar(20) NOT NULL DEFAULT 'reserved'
    CHECK (lifecycle IN (
      'reserved', 'uploaded', 'attached', 'cleanup_pending', 'deleted'
    )),
  scan_completed_at timestamptz,
  upload_expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT careers_file_one_target CHECK (
    num_nonnulls(application_id, general_application_id) <= 1
  ),
  CONSTRAINT careers_file_attachment_state CHECK (
    (lifecycle = 'attached') =
    (num_nonnulls(application_id, general_application_id) = 1)
  ),
  CONSTRAINT careers_file_clean_attachment CHECK (
    lifecycle <> 'attached' OR (
      scan_status = 'clean' AND scan_completed_at IS NOT NULL
      AND validated_mime IS NOT NULL AND byte_size IS NOT NULL
      AND sha256 IS NOT NULL
    )
  )
);
CREATE UNIQUE INDEX careers_file_application_purpose_uq
  ON public.careers_private_files (application_id, purpose)
  WHERE application_id IS NOT NULL;
CREATE UNIQUE INDEX careers_file_general_purpose_uq
  ON public.careers_private_files (general_application_id, purpose)
  WHERE general_application_id IS NOT NULL;
CREATE INDEX careers_file_recovery_idx
  ON public.careers_private_files (lifecycle, upload_expires_at);

CREATE TABLE public.careers_talent_memberships (
  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  name varchar(150) NOT NULL CHECK (length(btrim(name)) >= 2),
  email varchar(254) NOT NULL CHECK (length(btrim(email)) > 0),
  city varchar(150),
  country_code varchar(2) CHECK (country_code ~ '^[A-Z]{2}$'),
  role_interests varchar(1000),
  status varchar(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'active', 'withdrawn', 'expired')),
  consent_version varchar(100) NOT NULL
    CHECK (length(btrim(consent_version)) > 0),
  opted_in_at timestamptz NOT NULL,
  email_verified_at timestamptz,
  withdrawn_at timestamptz,
  verification_token_hash varchar(64)
    CHECK (verification_token_hash ~ '^[0-9a-f]{64}$'),
  verification_expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT careers_talent_verified CHECK (
    status <> 'active' OR email_verified_at IS NOT NULL
  ),
  CONSTRAINT careers_talent_withdrawal CHECK (
    (status = 'withdrawn') = (withdrawn_at IS NOT NULL)
  )
);
CREATE UNIQUE INDEX careers_talent_live_email_uq
  ON public.careers_talent_memberships (lower(email))
  WHERE status IN ('pending', 'active');

CREATE TABLE public.careers_talent_consent_events (
  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  membership_id integer NOT NULL
    REFERENCES public.careers_talent_memberships(id) ON DELETE RESTRICT,
  event varchar(30) NOT NULL CHECK (
    event IN ('opt_in', 'email_verified', 'withdrawal', 'expiry')
  ),
  notice_version varchar(100) NOT NULL
    CHECK (length(btrim(notice_version)) > 0),
  occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX careers_talent_events_member_time_idx
  ON public.careers_talent_consent_events (membership_id, occurred_at);

CREATE TABLE public.careers_submission_requests (
  id uuid PRIMARY KEY,
  owner_token_hash varchar(64) NOT NULL
    CHECK (owner_token_hash ~ '^[0-9a-f]{64}$'),
  request_hmac varchar(64) NOT NULL CHECK (request_hmac ~ '^[0-9a-f]{64}$'),
  request_kind varchar(20) NOT NULL
    CHECK (request_kind IN ('vacancy', 'general', 'talent')),
  state varchar(20) NOT NULL DEFAULT 'processing'
    CHECK (state IN ('processing', 'accepted', 'failed')),
  application_id integer REFERENCES public.applications(id) ON DELETE RESTRICT,
  general_application_id integer
    REFERENCES public.careers_general_applications(id) ON DELETE RESTRICT,
  membership_id integer
    REFERENCES public.careers_talent_memberships(id) ON DELETE RESTRICT,
  lease_expires_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT careers_request_result CHECK (
    (state <> 'accepted' AND
      num_nonnulls(application_id, general_application_id, membership_id) = 0)
    OR
    (state = 'accepted' AND (
      (request_kind = 'vacancy' AND application_id IS NOT NULL
        AND general_application_id IS NULL AND membership_id IS NULL)
      OR (request_kind = 'general' AND general_application_id IS NOT NULL
        AND application_id IS NULL AND membership_id IS NULL)
      OR (request_kind = 'talent' AND membership_id IS NOT NULL
        AND application_id IS NULL AND general_application_id IS NULL)
    ))
  )
);
CREATE INDEX careers_request_recovery_idx
  ON public.careers_submission_requests (state, lease_expires_at);
CREATE INDEX careers_request_expiry_idx
  ON public.careers_submission_requests (expires_at);

CREATE TABLE public.careers_notification_outbox (
  id uuid PRIMARY KEY,
  application_id integer REFERENCES public.applications(id) ON DELETE RESTRICT,
  general_application_id integer
    REFERENCES public.careers_general_applications(id) ON DELETE RESTRICT,
  membership_id integer
    REFERENCES public.careers_talent_memberships(id) ON DELETE RESTRICT,
  notification_kind varchar(30) NOT NULL CHECK (
    notification_kind IN ('hr_application_received', 'talent_verify_email')
  ),
  status varchar(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'sending', 'sent', 'dead', 'cancelled')),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  lease_token uuid,
  lease_expires_at timestamptz,
  provider_message_id varchar(255),
  last_error_code varchar(100),
  sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT careers_notification_target CHECK (
    (notification_kind = 'hr_application_received'
      AND num_nonnulls(application_id, general_application_id) = 1
      AND membership_id IS NULL)
    OR (notification_kind = 'talent_verify_email'
      AND application_id IS NULL AND general_application_id IS NULL
      AND membership_id IS NOT NULL)
  ),
  CONSTRAINT careers_notification_sent_time CHECK (
    (status = 'sent') = (sent_at IS NOT NULL)
  ),
  CONSTRAINT careers_notification_lease CHECK (
    status <> 'sending' OR
    (lease_token IS NOT NULL AND lease_expires_at IS NOT NULL)
  )
);
CREATE UNIQUE INDEX careers_outbox_application_uq
  ON public.careers_notification_outbox (application_id, notification_kind)
  WHERE application_id IS NOT NULL;
CREATE UNIQUE INDEX careers_outbox_general_uq
  ON public.careers_notification_outbox
    (general_application_id, notification_kind)
  WHERE general_application_id IS NOT NULL;
CREATE UNIQUE INDEX careers_outbox_talent_uq
  ON public.careers_notification_outbox (membership_id, notification_kind)
  WHERE membership_id IS NOT NULL;
CREATE INDEX careers_outbox_due_idx
  ON public.careers_notification_outbox (status, next_attempt_at);

COMMIT;
```

## Required application behavior — SQL alone does not supply this

1. Generate UUIDs server-side; no database extension is required. Hash random
   upload/session capabilities; never persist raw tokens. Bind idempotency UUID
   and upload ownership to the same browser capability. HMAC the canonical
   validated payload, including file IDs and approved CMS identity; never use
   plain hashes of guessable applicant information. Same key/different owner
   is rejected, same key/changed payload returns conflict, same accepted request
   replays its safe receipt. This is retry protection, not a lifetime ban on
   multiple applications by an email address.
2. Reserve upload metadata before issuing a narrowly scoped private upload URL.
   Restrict object keys to the server-owned private intake prefix; reject
   public URLs. Verify actual object size, MIME/signature and scanner verdict,
   not browser declarations. Persist scan errors and quarantine; do not allow HR
   downloads of unclean files. The scanner/provider remains unselected.
3. Finalize only clean files owned by that request. In one database transaction,
   lock/revalidate the mapping and internal job, create the existing application
   with explicit `job_id`, create its details, attach exactly one CV and at most
   one cover letter, enqueue HR notification and mark idempotency accepted.
   General intake uses its separate record and the same transactional pattern.
   Validate mapping.hr_job_id matches applications.job_id; ordinary FKs alone
   do not enforce that cross-table relationship.
4. The accepted application requires one attached clean CV. A cover-letter
   file and cover-letter text are mutually exclusive. These cross-table rules,
   field lengths on legacy columns and optional HTTPS URLs are checked by the
   service inside the transaction. Existing legacy rows are not retroactively
   subjected to new constraints.
5. Failed or uncertain storage/database outcomes are reconciled by owned upload
   IDs; never delete files merely because a request timed out. Attached files
   are not orphan-cleanup candidates. Orphan cleanup moves only unbound files
   to cleanup_pending, deletes only owned objects and records the outcome.
   Later retention-driven removal of attached documents needs a separately
   approved transaction that clears the target before changing lifecycle;
   this proposal enables no automatic deletion.
6. HR notifications go to server-configured **HR@esoko.com**, never an address
   supplied in the application. Store no email body/CV/cover letter in the
   outbox. Include only a minimal message and an authenticated HR link; never
   public document links or attachments. HR access retains existing
   SUPER_ADMIN/HR_ADMIN enforcement for both vacancy and general submissions.
7. Claim due outbox items using transactional row locks/SKIP LOCKED and leases.
   Commit the claim before external email I/O, then update with its lease token.
   Use bounded exponential retry, a dead-letter state and an HR retry action.
   Use the outbox UUID as provider idempotency key where supported. Delivery is
   at least once: a crash after provider acceptance can still duplicate an
   email when the provider cannot deduplicate; it must not duplicate an
   application. Do not promise exactly-once email.
8. Talent signup is optional and separate from applying. Start pending, send
   a verification message and activate only after token verification; rate
   limit signup/resend and use non-enumerating responses. Provider retries or
   an explicitly requested resend update the existing outbox item and rotate
   the membership's hashed verification token as appropriate. A sent request
   must not accidentally be reset by an ordinary worker retry. Rejoining after
   withdrawal creates a new membership and new evidence, not an inferred
   reactivation. Membership update and consent event are committed together.
   Verification URLs must avoid leaking tokens into logs/analytics.
9. No triggers are proposed. Services maintain updated_at, authorization,
   consent-event append-only behavior, state transitions and reconciliation.
   SQL CHECKs do not replace server validation, HR permission checks or a
   scanner. No client can choose arbitrary object keys, scanner status,
   membership status, approver IDs or notification state.
10. Explicit origin/CSRF protection, rate limits, safe filenames, safe
    downloads, size/time limits and accessible validation are implementation
    requirements. Do not log applicant details, capabilities or document
    contents. Successful acceptance is shown only after the durable commit;
    email failure does not turn it into a failed application.
11. Enforce permanent mapping associations in every administrative write path,
    not only in the public form. The proposed foreign keys and unique indexes
    do not themselves make a mapping immutable or verify that its job matches
    the application. This SQL contains no immutability trigger. Direct database
    maintenance must follow the same approved restriction; any future
    database-level enforcement needs a separately reviewed proposal.
12. Retire the legacy public submission handler at cutover and implement the
    staff-deletion conflict handling described above. Neither behavior is
    provided by creating the new tables.

## Required regression cases for the later build

These tests are specified for future implementation; none were run against a
database or live application during this document-only revision.

- Attempts to reassign any permanent mapping identity field are rejected for
  enabled and disabled mappings, including those with historical applications.
- Replacing a mapping creates a new approved association; accepted applications
  retain their old row and snapshot. Concurrent mapping replacement and
  submission either accept the originally validated role or fail safely.
- Direct anonymous POSTs to the retired numeric-ID and slug application routes
  return 410 before invoking multipart parsing, object storage or database
  insertion, with and without files or forged validation fields.
- Each new public finalization route rejects missing/mismatched mappings,
  missing CV/privacy acknowledgement, unclean or foreign-owned files, expired
  roles and invalid role questions. An alternate route cannot bypass checks.
- Account deactivation preserves historical approver identity. Physical
  deletion is blocked while an enabled mapping still requires that approver.
  Explicit disablement or authorized reapproval resolves the conflict without
  rewriting accepted applications; deletion races fail safely.
- Rollback/feature-disable paths never restore the retired public handler.
  Authenticated HR reads, notes, stage changes and authorized historical CV
  downloads still work.

## Retention and rollback

Proposed, **not approved**: six months for unsuccessful/general applications
and twelve months for opted-in talent membership. These periods are not
implemented as defaults or deletion jobs in this SQL. HR/privacy must approve
the start event, legal holds, withdrawal, deletion/anonymization, verification
token lifetime, upload expiry and idempotency retention before activation.
Pending-signup information also needs a short approved expiry.

No migration backfill, record deletion, automatic stage change, inferred
consent, ownership transfer, new database role or production DDL is proposed.
Foreign keys deliberately restrict accidental deletion of linked records;
this must not be mistaken for a complete retention policy.

If a later rollout fails, disable the new intake feature and workers and keep
only validated external application links; never reopen the retired public
submission endpoint. Keep additive tables and accepted
records for investigation; do not drop tables containing applicant records as
an automatic rollback. Review any data cleanup separately.

## Outstanding approvals and launch gates

- Review these eight tables and the exact SQL; execution remains separately gated.
- Review the immutable mapping, retired public endpoint and staff-deletion
  safeguards above as implementation requirements; document review is not
  permission to change those live behaviors.
- Confirm immutable CMS entry identity and approved real CMS-to-HR job pairings.
- Approve current production CMS content/source for launch; the existing
  QA example vacancy is not certified by this proposal.
- Confirm permission for the latest Careers hero photo. It is still unconfirmed.
- Approve privacy notice, retention and talent email-verification policy.
- Select and configure a verified email sender/provider and malware scanner.
- Supply/approve a development test inbox and synthetic submissions before
  browser submission tests; never send test applications to the real HR inbox
  by default.

## Verification before a future execution approval

1. Read-only metadata check of the actual target development schema, ownership,
   table-name collisions and referenced key types; no applicant-row sampling.
2. Implement matching Drizzle definitions only after source-change approval.
3. Generate and inspect the exact development diff against this proposal.
   Any extra ALTER/DROP/rename/backfill is a stop condition and requires review.
4. Run mocked transaction, role mapping, upload ownership/cleanup, scan,
   consent, idempotency and outbox tests without email/real applicant data.
5. Request separate approval for the reviewed development SQL; no automatic
   post-merge schema push may bypass that approval.
6. Production changes, if approved later, are reviewed in Publish's schema diff;
   do not introduce custom production migration/build/startup hooks.
