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
Normal-motion behavior is source-identical. Next adoption corrected one source
defect: reduced-motion mode retains final animate/whileInView targets, uses
initial=false and zero duration. Dropping all props after the false SSR snapshot
would leave source opacity 0 on hydrated content. See runtime.md.
Story includes all exports, entry, viewport, hover and replay. Verify reduced
motion in an SSR consumer too; the client-only story cannot prove hydration.
