# Careers: automatic role applications and external links

**Proposal only — no database changes or application behavior enabled.**
Prepared 29 November 2026.

## Decision and scope

The user wants **both automatic role applications and external links**.
For every verified, published, unexpired CMS vacancy:

- **Apply on Esoko** opens a form for that exact vacancy.
- **Apply on external site** is also shown when the CMS supplies a valid,
  credential-free HTTPS application URL. It is optional, not a prerequisite
  for applying on Esoko.
- The two options are labelled distinctly. External applications are handled
  by that external service; Esoko must not claim to have received them.
- Expired, unpublished or explicitly closed vacancies do not accept new
  applications through either button. Existing records remain available to HR.

This removes manual title-based pairing as a prerequisite for future CMS roles.
It does not reopen expired jobs, fabricate application destinations, extend
deadlines, or change existing HR jobs.

## Proposed change from the earlier design

The previous proposal required every CMS vacancy to map to an existing
`jobs` record. That table requires department, employment-type and experience
enums which are not consistently supplied by the CMS. Automatically inserting
guessed values would misrepresent the role.

**Proposed replacement:** automatically register each CMS role using its
immutable source identity, and store its applications in a new intake table.
Extend the existing protected HR pipeline to show both legacy applications and
new CMS applications. New intake has its own storage, not its own staff login
or separate support inbox. HR can view, download documents, add notes and
change application stages in the same HR area.

This is a design change requiring review. It replaces the earlier unexecuted
eight-table SQL, not an already-applied migration. The old proposal must not
be run alongside this one.

### Identity and automatic registration

1. Fetch vacancies only from the approved, server-configured CMS source.
   Do not accept an endpoint, workspace or environment from an applicant.
2. Preserve `(workspace, environment, immutable CMS entry ID)`. Observed
   `sys.id` UUIDs are candidates, but the CMS identity contract still needs
   verification before activation. Slugs and titles are display data, not IDs.
3. Automatically insert or update one registry row per verified source
   identity. A concurrent registration must resolve to the same row.
   Do not create new HR jobs or edit old jobs to make their titles match.
4. Registration is performed by the trusted backend under an explicitly
   enabled source policy, not by arbitrary anonymous create-job requests.
   Public page GETs must not write to the database.
5. Re-fetch the exact source vacancy and verify publication and deadline
   immediately before accepting an application. A stale registry record,
   missing entry, malformed deadline or upstream failure cannot authorize it.
6. Title, slug and external link changes update the display record, never its
   identity. Accepted applications retain a server-generated vacancy snapshot.
   Identity changes require a new registry row; never repoint an existing row.
7. Re-publishing the same CMS identity does not create another role. An
   intentionally new vacancy needs a new immutable CMS identity.
8. HR may suspend native intake for a role. Automatic refresh must not clear
   that local suspension. Closed roles must also lose external Apply buttons.

## Applicant and HR behavior

Required: full name, email, international phone, location, prefilled vacancy,
CV, and unchecked privacy acknowledgement. Optional: LinkedIn/portfolio and
cover-letter text **or** file. General applications have no vacancy; talent
membership is a separate, explicit consent.

Uploads: PDF/DOCX only, at most **5,000,000 bytes each**. Validate extension,
actual content and structure before private storage. DOCX validation must
inspect a valid Office document package, not merely a ZIP prefix, and impose
decompression limits. Reject legacy DOC, executable/disguised files, encrypted
or unsupported content that cannot be validated, and cover-letter text plus
file together. Validation is **not malware scanning**. No scanner-clean claim
or fabricated scanner result is permitted; scanning remains deferred.

HR access remains SUPER_ADMIN/HR_ADMIN only. Serve documents as attachments
with safe filenames and `nosniff`, never inline or at public object URLs.
New note authors use the existing staff identity. Deleting a staff account
may clear the note's author FK, but must not delete the application or note.
There is no staff-approver dependency for automatically registered roles.
Existing staff-deletion constraints and legacy application data remain intact.

Show success only after the application, attached CV, receipt and outbox entry
are committed. Email failure must not lose or duplicate the application.
The HR list must use source-qualified application IDs; integer IDs from old
and new tables can overlap and must never be treated as interchangeable.

## Exact proposed additive SQL

Hand-authored and source-reviewed, **not database-validated or generated**.
This document is not a migration and is not imported by the application.
Only new tables and indexes are proposed; no existing records are changed.
The existing `public.application_stage` enum is reused without alteration.

```sql
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

CREATE TABLE public.careers_cms_vacancies (
  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  source_workspace varchar(100) NOT NULL CHECK (length(btrim(source_workspace)) > 0),
  source_environment varchar(100) NOT NULL CHECK (length(btrim(source_environment)) > 0),
  cms_entry_id varchar(255) NOT NULL CHECK (length(btrim(cms_entry_id)) > 0),
  slug varchar(200) NOT NULL CHECK (length(btrim(slug)) > 0),
  title varchar(300) NOT NULL CHECK (length(btrim(title)) > 0),
  location varchar(300),
  employment_type varchar(100),
  external_application_url varchar(2048),
  published_at timestamptz NOT NULL,
  closing_at timestamptz,
  intake_suspended boolean NOT NULL DEFAULT false,
  source_checked_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT careers_cms_source_identity_uq
    UNIQUE (source_workspace, source_environment, cms_entry_id)
);

CREATE TABLE public.careers_intake_applications (
  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  kind varchar(20) NOT NULL CHECK (kind IN ('vacancy', 'general')),
  vacancy_id integer REFERENCES public.careers_cms_vacancies(id) ON DELETE RESTRICT,
  vacancy_snapshot jsonb,
  name varchar(150) NOT NULL CHECK (length(btrim(name)) >= 2),
  email varchar(254) NOT NULL CHECK (length(btrim(email)) > 0),
  phone varchar(32) NOT NULL CHECK (length(btrim(phone)) > 0),
  city varchar(150) NOT NULL CHECK (length(btrim(city)) > 0),
  country_code varchar(2) NOT NULL CHECK (country_code ~ '^[A-Z]{2}$'),
  portfolio_url varchar(2048),
  role_interests varchar(1000),
  cover_letter varchar(10000),
  stage public.application_stage NOT NULL DEFAULT 'New',
  privacy_notice_version varchar(100) NOT NULL
    CHECK (length(btrim(privacy_notice_version)) > 0),
  privacy_acknowledged_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT careers_intake_role_target CHECK (
    (kind = 'vacancy' AND vacancy_id IS NOT NULL
      AND vacancy_snapshot IS NOT NULL
      AND jsonb_typeof(vacancy_snapshot) = 'object')
    OR (kind = 'general' AND vacancy_id IS NULL AND vacancy_snapshot IS NULL)
  )
);
CREATE INDEX careers_intake_stage_created_idx
  ON public.careers_intake_applications (stage, created_at);
CREATE INDEX careers_intake_vacancy_idx
  ON public.careers_intake_applications (vacancy_id);

CREATE TABLE public.careers_intake_notes (
  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  application_id integer NOT NULL
    REFERENCES public.careers_intake_applications(id) ON DELETE RESTRICT,
  author_id integer REFERENCES public.users(id) ON DELETE SET NULL,
  body text NOT NULL CHECK (length(btrim(body)) BETWEEN 1 AND 10000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.careers_intake_files (
  id uuid PRIMARY KEY,
  owner_token_hash varchar(64) NOT NULL CHECK (owner_token_hash ~ '^[0-9a-f]{64}$'),
  application_id integer
    REFERENCES public.careers_intake_applications(id) ON DELETE RESTRICT,
  purpose varchar(20) NOT NULL CHECK (purpose IN ('cv', 'cover_letter')),
  private_object_key varchar(1024) NOT NULL UNIQUE
    CHECK (length(btrim(private_object_key)) > 0),
  original_filename varchar(255) NOT NULL,
  validated_mime varchar(150) CHECK (validated_mime IN (
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  )),
  byte_size integer CHECK (byte_size BETWEEN 1 AND 5000000),
  sha256 varchar(64) CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  validation_status varchar(20) NOT NULL DEFAULT 'pending'
    CHECK (validation_status IN ('pending', 'passed', 'rejected', 'error')),
  validated_at timestamptz,
  lifecycle varchar(20) NOT NULL DEFAULT 'reserved' CHECK (
    lifecycle IN ('reserved', 'uploaded', 'attached', 'cleanup_pending', 'deleted')
  ),
  upload_expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT careers_intake_file_target CHECK (
    (lifecycle = 'attached') = (application_id IS NOT NULL)
  ),
  CONSTRAINT careers_intake_file_validated CHECK (
    lifecycle <> 'attached' OR (
      validation_status = 'passed' AND validated_at IS NOT NULL
      AND validated_mime IS NOT NULL AND byte_size IS NOT NULL
      AND sha256 IS NOT NULL
    )
  )
);
CREATE UNIQUE INDEX careers_intake_file_purpose_uq
  ON public.careers_intake_files (application_id, purpose)
  WHERE application_id IS NOT NULL;
CREATE INDEX careers_intake_file_recovery_idx
  ON public.careers_intake_files (lifecycle, upload_expires_at);

CREATE TABLE public.careers_talent_memberships (
  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  name varchar(150) NOT NULL CHECK (length(btrim(name)) >= 2),
  email varchar(254) NOT NULL CHECK (length(btrim(email)) > 0),
  role_interests varchar(1000),
  status varchar(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'active', 'withdrawn', 'expired')),
  consent_version varchar(100) NOT NULL CHECK (length(btrim(consent_version)) > 0),
  opted_in_at timestamptz NOT NULL,
  email_verified_at timestamptz,
  withdrawn_at timestamptz,
  verification_token_hash varchar(64) CHECK (verification_token_hash ~ '^[0-9a-f]{64}$'),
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
  notice_version varchar(100) NOT NULL CHECK (length(btrim(notice_version)) > 0),
  occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX careers_talent_events_member_time_idx
  ON public.careers_talent_consent_events (membership_id, occurred_at);

CREATE TABLE public.careers_intake_requests (
  id uuid PRIMARY KEY,
  owner_token_hash varchar(64) NOT NULL CHECK (owner_token_hash ~ '^[0-9a-f]{64}$'),
  request_hmac varchar(64) NOT NULL CHECK (request_hmac ~ '^[0-9a-f]{64}$'),
  request_kind varchar(20) NOT NULL CHECK (request_kind IN ('vacancy', 'general', 'talent')),
  state varchar(20) NOT NULL DEFAULT 'processing'
    CHECK (state IN ('processing', 'accepted', 'failed')),
  application_id integer
    REFERENCES public.careers_intake_applications(id) ON DELETE RESTRICT,
  membership_id integer
    REFERENCES public.careers_talent_memberships(id) ON DELETE RESTRICT,
  lease_expires_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT careers_intake_request_result CHECK (
    (state <> 'accepted' AND num_nonnulls(application_id, membership_id) = 0)
    OR (state = 'accepted' AND (
      (request_kind IN ('vacancy', 'general')
        AND application_id IS NOT NULL AND membership_id IS NULL)
      OR (request_kind = 'talent'
        AND application_id IS NULL AND membership_id IS NOT NULL)
    ))
  )
);
CREATE INDEX careers_intake_request_recovery_idx
  ON public.careers_intake_requests (state, lease_expires_at);

CREATE TABLE public.careers_intake_outbox (
  id uuid PRIMARY KEY,
  application_id integer
    REFERENCES public.careers_intake_applications(id) ON DELETE RESTRICT,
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
  CONSTRAINT careers_intake_outbox_target CHECK (
    (notification_kind = 'hr_application_received'
      AND application_id IS NOT NULL AND membership_id IS NULL)
    OR (notification_kind = 'talent_verify_email'
      AND application_id IS NULL AND membership_id IS NOT NULL)
  ),
  CONSTRAINT careers_intake_outbox_sent CHECK (
    (status = 'sent') = (sent_at IS NOT NULL)
  ),
  CONSTRAINT careers_intake_outbox_lease CHECK (
    status <> 'sending' OR (lease_token IS NOT NULL AND lease_expires_at IS NOT NULL)
  )
);
CREATE UNIQUE INDEX careers_intake_outbox_application_uq
  ON public.careers_intake_outbox (application_id, notification_kind)
  WHERE application_id IS NOT NULL;
CREATE UNIQUE INDEX careers_intake_outbox_talent_uq
  ON public.careers_intake_outbox (membership_id, notification_kind)
  WHERE membership_id IS NOT NULL;
CREATE INDEX careers_intake_outbox_due_idx
  ON public.careers_intake_outbox (status, next_attempt_at);

COMMIT;
```

## Requirements SQL does not enforce alone

- Permanent CMS identity, trusted source, publication, expiry, valid external
  URLs, ISO country codes, phone/email validation and snapshot correctness
  require server checks. No client may choose arbitrary registry IDs or
  redirect an application to a different vacancy.
- An accepted role application must have exactly one validated CV. At most
  one cover-letter file is allowed, mutually exclusive with cover-letter text.
  Request kind must match the associated application kind.
- Use server-generated UUIDs and hashed upload capabilities. Bind files and
  HMAC-protected idempotency requests to the same owner. Replays return the same
  receipt; changed payloads and cross-owner retries fail.
- Validate buffered content before object upload, reserve its private key
  before storage I/O, then reconcile uncertain outcomes. File attachment,
  application, accepted request and notification must commit transactionally.
  Lock application/file/request rows so finalization and cleanup cannot race.
  Cleanup must not delete attached files or infer failure from an HTTP timeout.
- Use one acceptance service for all new public routes, with CSRF/origin checks,
  honeypot, limits and non-sensitive logs. Disable legacy anonymous numeric-ID
  and slug submission routes **in the same release**, before multipart parsing.
  Update legacy website callers; no bypass and no unsafe rollback.
- HR lists, counts, detail, notes, stages and protected downloads must support
  both storage sources. Do not expose either source to public accounts.
- Optional external clicks create no local application and no success receipt.
  Do not assume a remote form received a submission or import its records
  without a separately authorized integration.
- Outbox leases, bounded retry and provider idempotency do not promise exactly
  once email. Test notifications go only to an explicitly configured test
  inbox. **Never send to the real HR inbox in this task.** Until provider and
  test inbox are selected, sending and talent-verification activation stay off.
- No deletion job is activated by this proposal. The bracketed retention
  periods, start events, legal holds and deletion behavior require confirmation.
  Retention must account for linked files, requests, notes and notifications.

## Verification and approval gates

1. Approve this design replacement and the eight new tables above.
2. Verify CMS identity/source and read-only target schema metadata. No
   production DDL, applicant sampling, source-record editing or live security
   probes are authorized by this document.
3. Establish supported development recovery coverage; generate a matching
   additive Drizzle migration and review it before execution. Table collisions
   or extra ALTER/DROP/rename/backfill operations must stop the rollout.
4. Confirm provider/test inbox and privacy/retention policy before the
   corresponding email, submission tests or deletion operations.
5. Test automatic registration/republication, concurrent first submissions,
   missing external URLs, invalid external URLs, both buttons, role closure,
   stale CMS failures, identity changes, HR suspension and owner isolation.
6. Test content/size validation, orphan reconciliation, idempotency, legacy
   route retirement, HR authorization, notes/stages/download parity and staff
   deletion safety. Use isolated tests and synthetic applicants only.
7. Run builds, 360px/1440px accessibility checks and one authorized browser
   submission per form type with the approved test inbox. Stop before Publish
   with an exact change list, including the database diff for user review.

**Current status:** architecture and exact SQL drafted only. No migration,
database writes, native application forms, HR pipeline changes, emails or
publishing were performed for this revision.
