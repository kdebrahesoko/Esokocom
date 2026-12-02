---
name: Reduced-motion reveal pattern
description: Framer Motion whileInView reveals can leave content invisible for reduced-motion visitors.
---

Never write `whileInView={reduced ? undefined : {...}}` together with an `initial` that starts at opacity 0. Always keep the target `whileInView` and set the transition duration to 0 when motion is reduced.

**Why:** The reduced-motion hook returns false during server render and hydration, so the card mounts with opacity 0. Then the hook flips to true, the reveal target is removed, and the content never appears. The Company leadership cards were invisible this way (fixed 2026-11-29). Homepage SectorsSection still uses the same pattern.

**How to apply:** When touching any reveal animation, test with Playwright `reducedMotion: "reduce"` and check the computed opacity. Element screenshots of tall sections can render blank, so use viewport screenshots after scrolling.

Client-only design-system stories do not prove SSR hydration correctness.
Preserve a final animation target when a shared wrapper reacts to the real
preference after its false server snapshot; dropping all motion props can retain
the invisible server styles.

**Why:** During Next adoption, an extracted wrapper looked correct in the Vite
story but left Offering headings at opacity zero in the SSR application.

**How to apply:** Check actual computed visibility in the Next consumer, not only
the source library's client-rendered preview. Wait for hydration before diagnosing
temporary transform-related overflow.
