# Company reveal

Source `artifacts/esoko-next/src/components/company/Reveal.tsx:1–25`.
Export Reveal. Workspace-owned code; public destination `components/ui/reveal`.
Runtime: [contract](../runtime.md).

Evidence: CompanyPage, CompanySections, AccoladesSection.
Dependencies: React, Framer Motion, reduced-motion hook.
Preserve div/span/h1/h2/p tags, hidden/visible objects, delay 0, duration .65,
easing [.22,1,.36,1], once and -60px margin, arbitrary data attributes.
Under reduced motion, initial and animate are the visible state; never leave SSR
content hidden by removing only whileInView.
Only relative import and formatting changed. Story covers heading, paragraph,
horizontal motion, custom duration/delay and replay.
