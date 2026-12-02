# Source component inventory

Local source: `artifacts/esoko-next` at
`508d38dc11d4735a5638c57f28ba523f7e2c1356`.
Owned workspace application; no external application repository was imported.
Third-party behavior stays on public npm dependencies. Social icon artwork is
Simple Icons v11.15.0, CC0, with attribution retained when ported.

This inventory covers reusable visual primitives, not application-specific
pages, forms, product cards, navigation content, weather panels or Company
compositions. Counts refer to distinct consumer files, excluding definitions;
component boundaries follow the source files. No stock library families remain.

| Family | Build reference | Dependencies / blockers | Importance evidence | Chunk | Status |
|---|---|---|---|---|---|
| Offering motion | [motion](components/motion.md) | React, Framer Motion, reduced-motion hook | Four Offering page/card consumers | 1 | implemented |
| Company reveal | [reveal](components/reveal.md) | React, Framer Motion, reduced-motion hook | Three Company consumers | 1 | implemented |
| Company actions | [company-actions](components/company-actions.md) | Explicit demo callback provider | Two Company consumers, demo action on CompanyPage | 1 | implemented |
| Fields and feedback | [form-fields](components/form-fields.md) | React, Framer Motion, Lucide | ContactForm and DemoRequestForm | 1 | implemented |
| Scroll button | [scroll-button](components/scroll-button.md) | Framer Motion, reduced-motion hook, buttonClass | ProductsServicesPage and SectorsPage | 1 | implemented |
| Hero dots | [hero-dots](components/hero-dots.md) | Framer Motion, reduced-motion hook | ProductsServicesPage | 2 | pending |
| Social brand icon | [social-brand-icon](components/social-brand-icon.md) | Public platform type, CC0 paths | SocialLinks | 2 | pending |

Chunk 1 is the five-family pilot. Chunk 2 starts only after pilot approval.
No migration offer until all required families are implemented. User separately
requires approval before any existing screen changes.
