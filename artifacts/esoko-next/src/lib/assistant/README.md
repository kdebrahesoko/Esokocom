# Ask Esoko website assistant

## Scope and content

The root layout mounts a small client dialog across the public Next.js site.
`POST /esoko-next/assistant/chat/` runs in Next.js, outside the Express `/api`
namespace. No Express, database, migration or staff-session changes are needed.
The uploaded Vercel-style files were reference material, not copied as executable
scripts or imported wholesale. No archive images or private source documents ship.

`knowledge.ts` is the reviewed public brief with fixed source IDs and links.
Maintain it when the public site changes. It is not a live CMS search, vacancy
feed, account tool, crop or animal diagnosis service or order-support integration.
Agronomic advice is limited to the reviewed entries described below.
The AI Hub's concepts stay **Exploring**. Unverified certification, security,
reach, project-value and AI-availability claims from the attachment are excluded.

Replies use OpenAI `gpt-5.4-mini` through Replit AI Integrations. The official
`openai` SDK uses only server-side, platform-provisioned
`AI_INTEGRATIONS_OPENAI_BASE_URL` and `AI_INTEGRATIONS_OPENAI_API_KEY`.
No user API key is required; usage consumes Replit credits. Configuration is
loaded lazily: missing settings make chat unavailable, not the website.
The stateless implementation intentionally does not install the integration's
conversation-database templates or run any schema push.

## Agronomic advisor (website)

`agronomy.ts` routes each visitor's latest question before any model call.
It runs first in `generateAnswer` (`provider.ts`).

- **Escalate, fixed reply, no model call**: pesticides, chemicals, vaccines,
  diagnosis, and doses, sprays, disease or symptoms in a crop or animal
  question. The reply points to Contact, WhatsApp or the local extension officer.
- **Answer, verbatim**: a crop question that matches an entry in
  `agronomy-content.ts`. The approved answer is served as written, with its
  reviewed `sourceId`. It is not paraphrased, so nothing is generated.
- **Unavailable, fixed reply**: a crop question with no matching reviewed entry.
  The assistant says it has no reviewed advice and does not guess.
- **General**: everything else goes to the existing model path, unchanged.

`APPROVED_AGRONOMY` is **empty**, so every crop question currently gets the
unavailable reply. Entries need agronomist review, a reviewer name and date, and
a `sourceId` from `knowledge.ts`. Matching uses whole words on the latest message
only, and ignores earlier turns. Replies in French are not translated yet: an
approved answer is shown in English even in voice mode.

## Safeguards and limits

- Same-origin JSON POST only; cross-site browser requests fail. Explicit
  `ESOKO_PUBLIC_SITE_URL` origin supports a reverse proxy in production; the
  development origin also supports the managed Replit preview. No wildcard CORS.
- Max 24,000 body bytes (stream-counted), 12 alternating turns ending with user
  (in practice at most 11), 1,500 characters per turn. Extra roles and fields fail.
- 20 requests per forwarded-address hash and 60 total requests per 10 minutes;
  four concurrent requests per process. Salted hashes only, bounded memory.
  Invalid requests after origin/content-type checks also consume allowance.
- **Best-effort per-instance limits**, reset on restart and multiplied by
  replicas. Forwarded addresses are not authenticated user identity. The global
  cap limits header-rotation abuse within one instance but can affect other users.
  Add shared, trusted-edge rate/budget enforcement before broad production use;
  these controls are not a guarantee against automated abuse or spending.
- SDK timeout 30 seconds, at most one built-in retry with backoff, request
  cancellation/deadline 35 seconds. No automatic client retries.
- Structured replies cite only allowlisted source IDs; the server constructs all
  clickable source links. React renders replies as text, never HTML/Markdown.
  Citations are supporting references, **not proof that every answer is correct**.
- System instructions resist prompt injection but cannot guarantee factuality or
  immunity. The model has no tools, browsing, database, private CMS or action APIs.
- No app-side transcript logging, cookies, browser storage or database history.
  In-memory history survives Next navigation but is lost on reload; Clear chat
  and closing cancel in-flight requests. Clearing cannot retract data already
  sent to the AI provider. Infrastructure/provider processing and retention are
  separate: agree privacy wording and provider terms before public rollout.
- The visible notice identifies AI processing and asks visitors not to share
  personal/sensitive information. This is **not automatic PII detection/redaction**.
- WhatsApp opens the existing business contact separately with its standard
  greeting; no transcript is transferred and no live-agent connection is claimed.

## Voice mode (website)

The assistant dialog has an **Ask by voice** button and a **Read replies aloud**
toggle. No telephone channel exists.

- Speech-to-text: `POST /esoko-next/assistant/transcribe/` (multipart audio, max
  3 MB, one minute, WebM/MP4/Ogg/WAV/MP3). Uses `whisper-1` with verbose JSON
  to read the detected language.
- Text-to-speech: `POST /esoko-next/assistant/speak/` (JSON `{ text }`, max 2,000
  characters, MP3 out). Uses `tts-1`, voice `alloy`.
- Languages: English and French get spoken and written replies. Any other
  detected language is answered in English. Change `VOICE_LANGUAGES` in
  `voice-config.ts` to add more, after reviewing the replies.
- Disclosure: the dialog states the assistant is AI, and the disclosure is
  spoken when reading aloud is switched on.
- Human handoff: there is no live agent. A question about a person shows
  Contact and WhatsApp options, and so does a second failed voice attempt.
- Storage: audio is held in memory for the request and never written to disk
  or the database. Spoken replies are held as blob URLs and revoked after
  playback. Recordings go to the AI provider.
- Limits: the same per-instance limiter as chat, with its own budget for each
  route. Speech output accepts any text up to 2,000 characters, so a caller
  within the limit could use it as text-to-speech. Tighten this before
  broad rollout.
- Not verified here: a real microphone in a browser, live transcription or
  synthesis through the Replit AI integration, and whether `whisper-1` and
  `tts-1` are enabled for the integration. The tests use injected fakes.

## Verification

From the repository root, reuse the existing TypeScript test runner without
starting the API or importing its application:

```sh
pnpm --filter @workspace/api-server exec tsx --test ../esoko-next/tests/assistant.test.mjs
pnpm --filter @workspace/esoko-next typecheck
git diff --check
```

The test runner's working directory is API Server; source fixtures resolve
relative to the test file. Tests inject a fake provider and perform no network
or database calls. Separately exercise real model replies using non-sensitive
public questions, keyboard close/clear/cancellation, mobile layouts and unavailable
states. Do not use real personal records as prompts.

Before publication: approve the knowledge and privacy notice, confirm origin and
integration settings in production, review representative answers in relevant
languages, set an operational usage budget and strengthen distributed limits.
No publication or production-readiness certification is implied by development tests.

Development verification: 38 isolated tests passed, configured TypeScript and
whitespace checks passed, and the frozen lockfile installed offline with scripts
disabled. Three real public-information prompts returned HTTP 200 with curated
source links; a cross-origin request returned 403. Browser captures were reviewed
at 360, 768, 1024 and 1440px. Mocked browser replies verified safe text rendering,
unsafe-link rejection and Clear chat; error recovery, focus wrapping, Escape,
focus restoration and stale-response cancellation were also observed passing.
Early ad-hoc harness runs failed on a missing pinned browser and overly broad
selectors; the final focused assertions passed, but that script's last global
console assertion still failed because it counted the deliberately mocked 503
as unexpected. No blanket zero-error browser-suite pass is claimed.
The initial clean screenshot had no console errors; an existing user browser
still reported extension-injected `fdprocessedid` hydration attributes.
A production build/start and production configuration were not verified here.
