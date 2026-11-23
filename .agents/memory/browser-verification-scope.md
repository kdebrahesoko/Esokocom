---
name: Browser verification scope
description: Keep feature checks separate from unrelated page widgets and intentional failure responses.
---

Scope browser assertions to the feature under review rather than the first
dialog or a page-wide alert role. Classify deliberately injected HTTP failures
separately from unexpected console or application errors.

**Why:** Esoko pages combine independent dialogs and Next's route announcer.
A broad selector can inspect a different widget, while a mocked unavailable
response legitimately creates a browser network-error entry. Either can make a
working feature look broken.

**How to apply:** Identify the feature's own dialog and error region before
testing. Record expected error responses explicitly; still treat unexpected
exceptions, hydration differences and unrelated network failures as separate
findings. Never report a whole failed harness as passing just because its
feature-specific assertions succeeded.
