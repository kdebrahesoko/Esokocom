# Hero dots

Source `artifacts/esoko-next/src/components/offering/HeroDots.tsx:1–36`.
Export HeroDots. Workspace-owned; intended `components/ui/hero-dots`.
Evidence: ProductsServicesPage. Dependencies: React state/effect, Framer Motion,
reduced-motion hook. See [runtime contract](../runtime.md).
Full implementation was read after pilot approval. The port is source-identical
except for its relative hook import. Post-mount random generation, 28 dots,
decorative aria-hidden wrapper, pointer-event exclusion and Framer Motion
keyframes/timing remain unchanged. Reduced motion suppresses animation and leaves
dots transparent; do not claim static dots remain visible.
The bounded demo supports regeneration and mount/unmount without altering the
component API. Its parent controls are documentation-only. The Overview also
renders the original component inside a positioned surface.
