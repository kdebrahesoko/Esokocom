---
name: Branch promotion workflow
description: Esoko changes should be integrated through development and a reviewed PR to main.
---

For code changes, work on `development` first, verify the change, then open a pull request to `main`. Merge to `main` only through the reviewed pull request; do not push changes directly to `main`.

**Why:** The user explicitly set this as the team's go-live promotion flow.

**How to apply:** Use this sequence for future Esoko code changes, including deployment and storage work. Preserve `main` as the reviewed promotion branch.
