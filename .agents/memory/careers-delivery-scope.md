---
name: Public website CMS scope
description: Approved Careers and Blog delivery source and separation from existing staff and resource systems.
---

Public Next.js Careers should use the user-supplied Careers delivery CMS and each vacancy's external application URL. The user explicitly approved “Switch listings and application links” on 2026-11-19. This supersedes the earlier public Express-vacancy source, not the staff/admin careers system or its existing application records.

The user subsequently selected the shared **esoko-website** CMS workspace for both public Careers and Resources Blog. This supersedes the earlier separate Careers workspace; it does not authorize migrating other resource types or staff/admin systems. Preserve the existing Guides-to-Blog alias when switching the Blog source.

**Why:** CMS vacancy identifiers are not verified mappings to Express job records. Sending them to the existing CV/application endpoint could attach applications to the wrong role.

**How to apply:** Keep the delivery credential server-only and preserve the Careers employer-brand content. Do not reconnect CMS vacancies to the internal application form without a separately verified identifier mapping and approval. A missing application URL is not permission to invent a destination or reuse an unrelated form. The supplied source is QA and its example/live test role contains Bitwarden-related copy; neither that copy nor a production source has been certified for launch.
