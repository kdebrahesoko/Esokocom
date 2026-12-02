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
- Source uses an application i18n JSX runtime. This English library uses ordinary
  React JSX; translations stay application-owned. No custom JSX runtime is needed
  for these source families' behavior.
- Framer Motion is the original behavior dependency; do not replace it with
  hand-rolled CSS lookalikes. Lucide remains the source feedback icon library.
- `BookDemoContext.tsx` is navigation, not a visual provider. Library preserves
  useBookDemo's shape through an explicit DemoHandoffProvider; absence throws.
  Consumers retain their real locale-aware routing callback.
- Generated theme owns Tailwind and applies preflight. Existing Next uses scoped
  preflight without global reset; migration must audit this difference rather
  than blindly importing CSS or deleting local styles.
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
