# Web migration gate

The user approved application to Esoko Next.js after the completed extraction
was presented. Pilot approval alone was not migration permission. Other apps
and canvas frames remain outside that approval.

After approval:
1. Read docs/AGENTS.md, consuming-web.md and references/runtime.md.
2. Audit all source theme scopes. Preserve Resources/Careers paper styles and
   the existing root theme unless their replacement is explicitly approved.
3. Render the package ScrollButton/buttonClass in the approved consumer and
   verify imports, token resolution, scoped reset behavior and types.
4. Move one approved family at a time to direct package imports. Preserve
   application locale routing, business logic and data ownership.
5. Route WorkWithEsokoButton through DemoHandoffProvider using the app's real
   handoff callback. Never move application routing into this package.
6. Remove a local implementation only when all its exports are captured,
   source consumers have moved, and responsive/interaction checks pass.

Use the generated `next.css` entry rather than the standalone global theme in
Next. Keep application-owned translation and navigation providers; moving form
visuals must not change labels, errors or routing in translated pages.

Do not delete UI or toast files merely because a scaffold example says so.
Only the captured source Button is replaced here; no toast system is shipped.
