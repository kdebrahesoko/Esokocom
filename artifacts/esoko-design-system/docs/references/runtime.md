# Source runtime contract

Snapshot: `508d38dc11d4735a5638c57f28ba523f7e2c1356`.

- `artifacts/esoko-next/src/app/[locale]/globals.css:1–186`: Google Fonts,
  Tailwind 4 theme/utilities, brand scopes at 89–132, scoped preflight,
  elevation utilities and reduced-motion scrolling.
- Source has no complete Next dark mode. This artifact's dark colors, sidebar
  role assignments and chart role assignments are derived and labeled.
- Source CSS primary is green, brand is orange. Tokens preserve both; source HSL
  is converted to nearest 8-bit hex, with minor subchannel rounding.
- `artifacts/esoko-next/src/hooks/use-reduced-motion.ts:1–24`: reactive
  useSyncExternalStore media-query hook, stable false SSR snapshot. Ported without
  behavior changes under a relative package import.
- Source uses an application i18n JSX runtime. Library JSX modules explicitly
  select ordinary React JSX. ComponentTextProvider bridges shared form labels,
  errors and feedback to an application-owned translation callback; default
  identity preserves English. No application-specific runtime dependency leaks
  into this package.
- Framer Motion is the original behavior dependency; do not replace it with
  hand-rolled CSS lookalikes. Lucide remains the source feedback icon library.
- Next adoption found and corrected a source hydration defect in Motion:
  reduced-motion updates must retain final animation/reveal targets with zero
  duration, not drop all props after SSR has emitted opacity 0. Normal motion
  is unchanged. This is a documented source-parity exception for visible content.
- `BookDemoContext.tsx` is navigation, not a visual provider. Library preserves
  useBookDemo's shape through an explicit DemoHandoffProvider; absence throws.
  Consumers retain their real locale-aware routing callback.
- Standalone styles.css owns Tailwind/preflight; token-only next.css has neither.
  Next uses next.css to preserve its scoped reset and per-page palettes.
- Stock scaffold hooks, UI modules, demos and their preview imports were removed.
  The preview uses native shell controls, not unlisted exported primitives.
- No Next Image or Link shim is required by these families. No source alias or
  sibling artifact import remains. Application compositions are not ported.
- HeroDots keeps its source Tailwind emerald color and post-mount random dot
  generation; under reduced motion the source leaves dots transparent.
  SocialBrandIcon keeps its exact CC0 paths and a local platform union, not the
  source application's profile links.

Do not mistake source fidelity for accessibility approval: source orange,
muted text, some small targets and some feedback motion need review before use.
