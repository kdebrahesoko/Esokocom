---
name: Public website CMS scope
description: Approved Careers and Blog delivery source and separation from existing staff and resource systems.
---

Public Next.js Careers should use the user-supplied Careers delivery CMS and each vacancy's external application URL. The user explicitly approved “Switch listings and application links” on 2026-11-19. This supersedes the earlier public Express-vacancy source, not the staff/admin careers system or its existing application records.

The user subsequently selected the shared **esoko-website** CMS workspace for both public Careers and Resources Blog. This supersedes the earlier separate Careers workspace; it does not authorize migrating other resource types or staff/admin systems. Preserve the existing Guides-to-Blog alias when switching the Blog source.

On 2026-12-21, the user chose to connect production eCloud Blog and Careers
entries to the **current root website**, rather than move Next.js from its
parallel `/esoko-next` path to `/`. The root Vite site remains in place.

**Why:** The user wants eCloud publication to update the main public site
without an unrelated full-site routing cutover.

**How to apply:** Keep eCloud delivery server-side so its key never reaches the
browser. Development uses QA; production uses the production delivery feed.
Once the code is published, newly published eCloud entries should appear on a
subsequent page request. Do not infer approval to replace the root site with
Next.js or to move non-Blog/Careers content into eCloud.

**Why:** CMS vacancy identifiers are not verified mappings to Express job records. Sending them to the existing CV/application endpoint could attach applications to the wrong role.

**How to apply:** Keep the delivery credential server-only and preserve the Careers employer-brand content. Do not reconnect CMS vacancies to the internal application form without a separately verified identifier mapping and approval. A missing application URL is not permission to invent a destination or reuse an unrelated form. The supplied source is QA and its example/live test role contains Bitwarden-related copy; neither that copy nor a production source has been certified for launch.

On 2026-11-28, the user approved the architectural direction of retaining CMS vacancies and explicitly mapping them to the existing HR application system. This is not approval for exact schema changes, SQL execution, inferred job mappings, or sending emails. Preserve existing external application behavior until a verified replacement is approved and implemented.

**Why:** Applications should remain durably available in the HR pipeline rather than depend on email delivery.

**How to apply:** Propose a server-validated, stable CMS-identity mapping and a separate general-application model for review before implementation. Keep database execution, photo consent, email setup and real test submissions separately gated.

On 2026-11-29, the user approved the proposed Careers application **design only**:
explicit immutable CMS-to-HR identity mapping, durable HR intake with private
documents and notification links, separate general applications and opt-in
talent membership. They explicitly selected **photo permission not confirmed**.

**Why:** Design approval must not be treated as permission to execute database
changes, activate email delivery, implement the page, or publish identifiable
people without confirmed marketing permission.

**How to apply:** Keep the newly supplied Careers group photo private until its
specific permission is confirmed. Prepare exact schema/SQL for separate review;
retention, email provider/sender, test inbox and actual job pairings still need
approval. Do not infer these approvals from the approved design.

The user's later instructions on 2026-11-29 supersede the unconfirmed-photo
gate: they confirmed everyone in the newly attached Careers hero photo agreed
to its use on the Careers page. Optimize to WebP and remove EXIF/GPS before
public use. This permission does not extend to unrelated photos.

**Why:** The user explicitly confirmed consent in the attached implementation
instructions; repeating the old unconfirmed gate would ignore that decision.

**How to apply:** Follow the ordered rollout and stop for explicit vacancy
pairing confirmation before schema/intake/UI work. Unconfirmed vacancies must
use clearly labelled general intake, never a guessed job association; closed
roles must not be presented as open. First-phase uploads are PDF/DOCX only,
with strict content validation and private download-only HR access; malware
scanning is deferred, not performed or implied. Never send to the real HR
inbox in this task. Provider/test-inbox placeholders and retention policy
require resolution before their corresponding operations.

The user subsequently requested **both automatic role applications and external
links**, including future posted vacancies. Manual matching must not be a
permanent prerequisite for every new role.

**Why:** They explicitly chose both options rather than external-only or
automatic-only intake. The architecture is still subject to schema review;
this choice alone is not permission to execute SQL or activate HR emails.

**How to apply:** Keep website and external application options distinct.
Offer a valid supplied external destination alongside native intake once
implemented. Preserve stable source identity, never infer a title-based HR
pairing, and keep expired/unpublished roles closed. The user approved the
CMS-native registry and unified HR display **design only** on 2026-11-29.
That approval does not authorize migration execution, email activation or
publishing, and does not mean native application intake is implemented.
