# DCaaS public content

The existing `/solutions/deployments/` URL now serves Data Collection as a
Service (DCaaS). Its old navigation destination remains valid. No new API,
database table, project administration form, or downloadable source document
was added.

## Sources and editorial safeguards

The user supplied a DCaaS HTML design, a 33-project JavaScript catalogue, a
service profile PDF and the Insyt/Gemini hero graphic. The catalogue was read
as reference data, not executed. Its 33 project identities and 26 distinct
commissioning-client strings are retained in `dcaas-projects.ts`. Ten further
references from the PDF's historical table bring the total to 43 references
and 34 distinct client strings. Those additional entries contain only the
stated client, country, year and delivery model; unprovided scope/results
have not been inferred. Cross-sector denotes an unspecified project sector.

The user confirmed that **financial amounts only** must be hidden.
Non-financial project highlights remain where the supplied sources do not
conflict. Financial amounts, budgets and internal strategy are not included
in public data, browser code, metadata or downloads. The PDF is not published.
Existing generic Deployments statistics, fictional case examples and the
unverified testimonial were replaced, not carried into DCaaS.

Before publication, the content owner should reconcile:

- WFP FSA Phase II: catalogue says 2025, PDF says 2024; public date omitted.
- LEAP 3, Upper West, health enrolment and several historical reach figures:
  differing scope/counts across supplied material; disputed highlights omitted.
- CCAFS “present” and GNHR “being registered”: current delivery status has not
  been independently established; avoid those current-status assertions.

Project references describe supplied experience, not a claim that every
assignment is completed or still active. No paraphrased reference letter is
presented as a direct quote. Security certifications and universal accuracy,
coverage, delivery-time or GPS guarantees have not been asserted.

## Assets and maintenance

- `public/site-assets/dcaas/hero.webp`: user-requested service illustration,
  optimized and metadata stripped; not documentary field photography.
- `social.webp`: 1200×630 derivative for Open Graph/Twitter.
- Supporting photographs reuse approved, no-face Company gallery images.
- Client marks reuse existing partner assets with visible organization names.
  The Ghana registry is labelled as a programme. Missing client logos are not
  fabricated: all clients are also listed by name.
- Add or update reviewed public project data in `dcaas-projects.ts`. Never
  paste the confidential profile or financial fields into this module.

`DcaasPage` is a Server Component. Only `DcaasProjects` is interactive.
All projects render initially; native expandable details work before
JavaScript. Filters run locally without API calls or form submissions.
Metadata uses the existing site URL configuration and retains preview noindex.
