# Scroll button

Source `artifacts/esoko-next/src/components/offering/ScrollButton.tsx:1–21`
and `components/offering/button-styles.ts:1–11`.
Exports ScrollButton; utility buttonClass. Workspace-owned source.
Public destinations `components/ui/scroll-button`, `lib/button-styles`.
Runtime: [contract](../runtime.md).

Evidence: ProductsServicesPage, SectorsPage.
Preserve Framer Motion button, target/className/children/ariaLabel/bounce/ease/
testId; reduced motion auto scroll, otherwise smooth, block start.
Bounce y[0,8,0], repeat Infinity, duration2; off with reduced motion.
buttonClass default/outline, source elevation states and disabled styles retained.
Story includes default, outline, bouncing icon label, disabled utility example.
ScrollButton has no disabled prop; do not imply it does.
