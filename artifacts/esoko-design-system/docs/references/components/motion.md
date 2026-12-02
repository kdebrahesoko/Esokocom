# Offering motion

Source `artifacts/esoko-next/src/components/offering/Motion.tsx:1–55`.
Exports Motion, FadeUp, RevealUp. Workspace-owned code; Framer Motion is a public
npm dependency. Public destination `components/ui/motion`.
Runtime: [contract](../runtime.md).

Evidence: ProductsServicesPage, SectorsPage, SolutionPage, ProductCard.
Dependencies: useReducedMotion, React, Framer Motion. No source CSS beyond
consumer-supplied classes. Preserve div/p/h1/h2/ul/tr/span, initial/animate/
whileInView/whileHover/viewport/transition, respectReduced default true, style/id.
FadeUp defaults delay 0, duration .55, y24; RevealUp .45/y20, once/margin -60px.
Port changes only import path and whitespace. No behavior redesign.
Story includes all exports, entry, viewport, hover and replay. Reduced-motion
mode removes transition props, as in source.
