---
name: Public Careers delivery scope
description: Approval to use the Careers delivery CMS and external applications without changing staff systems.
---

Public Next.js Careers should use the user-supplied Careers delivery CMS and each vacancy's external application URL. The user explicitly approved “Switch listings and application links” on 2026-11-19. This supersedes the earlier public Express-vacancy source, not the staff/admin careers system or its existing application records.

**Why:** CMS vacancy identifiers are not verified mappings to Express job records. Sending them to the existing CV/application endpoint could attach applications to the wrong role.

**How to apply:** Keep the delivery credential server-only and preserve the Careers employer-brand content. Do not reconnect CMS vacancies to the internal application form without a separately verified identifier mapping and approval. The supplied source is QA and its example/live test role contains Bitwarden-related copy; neither that copy nor a production source has been certified for launch.
