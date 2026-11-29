# Careers vacancy pairings — first approval checkpoint

Read-only review on 29 November 2026. No pairings were stored, no database rows
were changed, no schema was applied and no application/email was submitted.

## Source and identity

The currently configured website CMS delivery source is:
`https://qa-content-api.esoko.com/api/v1/delivery/esoko-website/master/entries`.
All pages of the Careers delivery listing were fetched: total 2, returned 2.

Both entries expose UUID-shaped `sys.id` values independently of their slugs.
These are the candidate stable identifiers below. The delivery provider's
guarantee that they survive updates and slug changes has not been verified;
do not enable native intake until that contract is confirmed.

## Proposed pairings

| CMS vacancy | CMS `sys.id` | Relevant CMS metadata | Proposed HR pairing |
| --- | --- | --- | --- |
| Field Agent role (`field-agent-role`) | `e8918de6-11cc-465f-881a-b18ff713546d` | Published 23 November; location, employment type and closing date absent | **No valid match.** Field Operations Manager is not the same role and must not be inferred as a pairing. |
| Snr. Front End Developer (`snr-front-end-developer`) | `e7aef91b-73ef-4c8e-adcf-35b6210393e0` | Ghana Remote; Contract; closing date 19 November 2026, already past | **No valid match.** Closest title is HR job 6, Frontend Engineer, but that job is Full Time and expired 10 October 2026. Do not pair. |

No role is recommended for native vacancy-specific intake in its current state.
Publication metadata is not proof that a job is still open.

## Internal HR jobs checked

Read-only queries selected job metadata only, not applicants, users or sessions.
The production database returned eight jobs; development contains the same
eight plus the explicitly labelled test job below.

| HR job ID | Title | Type | Recorded deadline | Availability concern |
| --- | --- | --- | --- | --- |
| 1 | Senior Software Engineer | Full Time | 30 September 2026 | Expired |
| 2 | AI / ML Engineer | Full Time | 15 October 2026 | Expired |
| 3 | Product Manager — Data & Analytics | Full Time | 20 September 2026 | Expired |
| 4 | Field Operations Manager | Full Time | 5 October 2026 | Expired; not equivalent to Field Agent |
| 5 | Agronomy Specialist | Full Time | 25 September 2026 | Expired |
| 6 | Frontend Engineer | Full Time | 10 October 2026 | Expired; CMS contract role differs |
| 7 | Marketing Manager | Full Time | 1 October 2026 | Expired |
| 8 | Data Scientist | Full Time | 20 October 2026 | Expired |
| 9, development only | Test Featured Job | Full Time | `Dec 2026` | Test data; ambiguous date; not a production vacancy or pairing candidate |

All returned jobs have Published status, which does not override their
deadlines. Queries were bounded at 200 rows; results were below that cap.
This review does not change or extend any deadline.

## Confirmation requested

Recommended: **confirm no vacancy-specific pairings for now**. Once the future
general application flow is implemented, unconfirmed vacancies use the user's
requested label **Apply via general application**, and are recorded as general,
not as an application to an unverified internal job.

For an expired vacancy, clearly state that the listed vacancy is closed. Any
general-application action must be separately labelled as future opportunities;
it must not imply that the expired role is accepting applications.

Alternatively, provide the intended internal HR job ID for each CMS entry and
authorize corrected role metadata/deadlines through the normal HR/CMS workflow.
No guess, title similarity or implicit extension is accepted as confirmation.
Actual edits remain separate from this read-only pairing review.

## Later-phase items not yet resolved

- Latest Careers hero photo permission is now confirmed by the user's attached
  instructions. Optimization and public use have not started.
- Email provider and test inbox remain bracketed placeholders in the attachment.
  No email may go to HR in this task, including tests.
- Retention values appear as bracketed 12/24-month suggestions; confirm the
  periods and their start events before enabling any automatic deletion.
- Strict content validation, PDF/DOCX only and no malware scanning in the first
  phase supersede the earlier DOC/scan-required draft. The schema proposal must
  be reconciled before a migration is prepared; validation is not a clean scan.
- Replit's supported development recovery route is a checkpoint with database
  snapshot coverage verified. Do not create an in-project dump or claim a
  checksum proves a restorable database. Recovery evidence is a gate before
  any development schema change.

**STOP:** await pairing confirmation. Do not start the migration, intake, hero
implementation, real notifications or test submissions at this checkpoint.
