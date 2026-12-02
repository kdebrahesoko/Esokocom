# Form fields and feedback

Source `artifacts/esoko-next/src/components/forms/fields.tsx:1–122`.
Exports inputClass, Field, errorProps, ServerError, SubmitLabel, SuccessPanel,
NoScriptNote. Workspace-owned; public destination `components/ui/form-fields`.
Runtime: [contract](../runtime.md).

Evidence: ContactForm and DemoRequestForm use fields, ARIA error helper, pending
labels and success/reset. Retain Framer Motion and Lucide icons; no form API
or submission hook is imported into the library.
Preserve exact source props, ARIA labels/status/assertive alert, reference number,
required marker, error identifiers, busy label and reset callback. Story toggles
all important states locally, with no request or storage side effects.
Known source limitations: 14px text/40px inputs; orange feedback/focus; source
feedback animations do not consult reduced motion. Preserve and document rather
than silently change behavior during extraction.
Light styling is source-identical. Derived dark additions only: red-300 inline
error text, card surface behind the reference number, muted reset hover surface.
These preserve light appearance and do not change props or behavior.
During Next adoption the modules gained an explicit React JSX pragma and optional
ComponentTextProvider integration. Field labels/errors, required marker, server
feedback, pending text, confirmation/reference/reset and noscript guidance use
the consumer's callback. Identity is the default. No route, catalog or submission
logic is part of this library; English node structure and source ARIA are retained.
