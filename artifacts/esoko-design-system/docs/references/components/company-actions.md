# Company actions

Source `artifacts/esoko-next/src/components/company/CompanyButtons.tsx:1–20`.
Exports ScrollToButton and WorkWithEsokoButton.
Public destination `components/ui/company-actions`. Workspace-owned source.
Runtime: [contract](../runtime.md).

Evidence: CompanyPage and CompanySections.
Preserve target/className/children/testId, button type, optional scroll target and
smooth scrolling. WorkWithEsokoButton calls useBookDemo().open.
Application-only source dependency:
`components/home/BookDemoContext.tsx:1–22` navigates to a localized demo route.
Library shim is explicit `lib/demo-handoff`: consumer callback, no guessed route
or backend. Missing provider throws. User screen behavior stays in the app.
Story proves callback receipt, scroll target, no network operation.
Source does not expose disabled, size or variant props; className owns appearance.
