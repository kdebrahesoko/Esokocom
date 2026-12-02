# Social brand icon

Source `artifacts/esoko-next/src/components/site/SocialBrandIcon.tsx:1–22`.
Export SocialBrandIcon. Source paths: Simple Icons v11.15.0, CC0, attribution in
source comment. Workspace wrapper; intended `components/ui/social-brand-icon`.
Evidence: SocialLinks. Type SocialPlatform lives in source lib/site-config.
See [runtime contract](../runtime.md).
The source implementation and `lib/site-config.ts:1–10` platform type were read
after pilot approval. The local union exports exactly Facebook, Instagram,
LinkedIn, X and YouTube without importing application profile URLs.
All five path strings, viewBox 0 0 24 24, 24px dimensions, currentColor fill,
aria-hidden and focusable=false are unchanged. Original CC0 attribution stays.
One demo shows all platforms as labelled controls, inherited-color artwork,
keyboard focus and local callback feedback. No external navigation occurs.
