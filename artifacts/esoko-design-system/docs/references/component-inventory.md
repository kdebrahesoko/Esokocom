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
| Hero dots | [hero-dots](components/hero-dots.md) | Framer Motion, reduced-motion hook | ProductsServicesPage | 2 | implemented |
| Social brand icon | [social-brand-icon](components/social-brand-icon.md) | Public platform type, CC0 paths | SocialLinks | 2 | implemented |
| Source Button | [button](components/button.md) | Radix Slot, CVA, cn | Six homepage, Navbar and form consumers | Migration audit | implemented |

The five-family pilot was approved before chunk 2. The recursive migration audit
found the Button nested under home/ui; it is captured as an additional family
rather than left as a local duplicate. All eight families are now
implemented with matching demos and navigation entries. No pending, deferred or
blocked family remains in this extraction. Applying the package to any existing
screen or canvas mockup requires separate approval. The user has approved Next.js
only; no legacy-site, mobile or canvas adoption is implied.
