# Esoko AI Hub

Public route: `/solutions/ai-hub/`. The Services menu places it immediately
after DCaaS. The existing AI analytics route is not replaced.

## Editorial scope

The supplied AI Hub brief describes opportunities, not verified product
availability. All listed concepts are therefore **Exploring**. This is not
evidence that no related implementation exists: availability, pilot results,
languages, channels, model providers and operational safeguards still need
confirmation before any concept is presented as Live or Pilot.

`ai-hub-content.ts` holds the solution catalogue, proposed safeguards and FAQs.
Each concept identifies its input, possible AI assistance and human review.
High-stakes credit, protection and field-quality decisions are not presented
as automated services. No compliance certification, numerical reach,
exclusive market position or pilot outcome is asserted.

The public `https://ecloud.esoko.com/` page was reviewed during implementation.
It displayed a management-dashboard sign-in. No authentication was attempted,
and no AI features or integrations were verified. The link is a sign-in
destination, not a claimed AI demo.

## Implementation boundaries

This is a Server Component using native FAQ disclosures and supplied field
imagery. The AI Hub hero uses the user-provided Esoko AI Hub banner instead of
the basic-phone alert photo. The banner describes proposed use cases, not
confirmed live products. Metadata uses the existing public-page helper, shared
Esoko social image and preview noindex policy.

Three illustrations in `public/site-assets/ai-hub/` were supplied by the team
(converted to WebP, under 150 KB each). They are AI-generated: they show
invented people, Esoko-branded clothing and concept infrastructure. Each is
captioned as illustrative. The Insyt image prints processing-time and
percentage figures that are **not** Esoko claims and must not be reused. These
images include people, so they do not meet the "no-face library photograph"
rule above. Check that policy before publishing, or swap them for approved
library photography.

Contact, demo and blog links use existing destinations. There is no live AI
demo, new form, provider integration, model call, tracking or new dependency.
The blog link is general: no AI category or AI-specific article feed has been
verified. Do not imply otherwise without checking the CMS.

Tests: from the workspace root, run
`node --experimental-strip-types --test artifacts/esoko-next/tests/ai-hub.test.mjs artifacts/esoko-next/tests/marketplace-navigation.test.mjs`.
