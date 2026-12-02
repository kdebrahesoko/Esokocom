# Next.js adoption verification

The user approved applying the completed system to Next.js only. This adoption
does not authorize legacy-site, mobile or canvas changes, a redesign or publishing.

## Implementation boundaries

- Next imports all eight source families, buttonClass and the reduced-motion
  hook from the workspace package. Superseded local implementations were removed
  after consumers moved; application pages, business forms and navigation remain.
- The recursive audit found one missed family in home/ui: the source Button.
  Its Radix Slot, variants, sizes, ref forwarding and exact class strings are
  captured and registered in the living guide, rather than leaving a duplicate.
- Generated next.css supplies scoped source-light tokens without global
  preflight or another Tailwind import. Next keeps its reset, root fallback
  palette and Resources/Careers paper/forest styles. No dark-mode rollout.
- A client adapter inside I18nProvider supplies the existing demo handoff and
  catalog translation callbacks. The package explicitly uses React JSX and has
  no dependency on application translation code. The extraction script follows
  shared package imports so future form text is not lost from review catalogs.
- Corrected the source Motion reduced-motion hydration defect: targets remain
  active with zero duration instead of leaving server-emitted hidden styles.
  Normal animations are unchanged.

## Evidence

- The ScrollButton/buttonClass gate passed in Next before bulk replacement.
- Next and library TypeScript checks passed; Next production compilation and
  all page-generation steps passed. The library production build passed with
  its configured PORT/BASE_PATH.
- Existing database-free suite: 274 initial passing checks; its two source-path/
  isolated-React check adaptations subsequently passed. New adoption checks cover
  scoped tokens, removal of local copies, catalog/provider wiring and the
  reduced-motion target regression.
- Before/after comparisons for Home, Company, Sectors, Products & Services,
  Demo, Resources, Careers and French Demo preserved H1/H2 copy/order and form
  labels. Sampled heading/email/header colors, surfaces, fonts, sizes, radius
  and dimensions matched (Company had only subpixel height rounding).
- All eight routes fit 360/768/1024/1440px without body overflow after hydration.
  Headings/reveals are visible under reduced motion.
- French Company action reached /esoko-next/fr/demo/. Validation preserved ARIA
  error linkage. An intercepted failure kept entered values; an intercepted
  success showed a synthetic reference and translated confirmation/reset.
  Both POSTs were fulfilled locally, not forwarded. No real data was submitted.
- No page exceptions, invalid-hook or hydration errors were observed in those
  route/interaction checks.

These are development-preview and source-parity checks, not production launch,
independent content verification or accessibility certification. Source
contrast/target-size and feedback-motion limitations remain documented.
