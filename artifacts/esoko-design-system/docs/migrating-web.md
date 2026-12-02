# Web migration gate

No migration is authorized. The source inventory is complete; obtain the user's
separate approval to apply this system before changing any existing screen.
Pilot approval means continue extraction, not migrate the site.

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

Do not delete generic UI or toast files based on scaffold migration examples;
this package ships neither a generic Button nor a toast system.
