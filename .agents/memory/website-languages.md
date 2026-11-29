---
name: Website languages
description: Rules and pitfalls for the Next.js site's multi-language support (French draft, Twi/Ewe/Hausa, English parity).
---

- French may appear only on the development preview, labelled "Draft", until a fluent reviewer approves it; then set its status to complete.
- Twi, Ewe and Hausa must be translated by Esoko staff. Never machine-translate them.
- English output on the published site must stay byte-identical to the build before languages were added.

**Why:** The user approved French as a draft for preview only, and asked for local-language translations by staff. English parity was a stated requirement.

**How to apply:**
- Check English with the parity script against a production build of the previous commit, using `git archive` into `generated-artifacts/`. Set ESOKO_INTERNAL_API_BASE_URL to `http://127.0.0.1:8080/api/` or the sectors and resources pages return 500 in both builds.
- English is served internally from `/en`. During prerendering, `usePathname` reports `/en`, so any path normalisation must strip `/en` too. Otherwise the homepage navbar loses its overlay style.
- The proxy matcher needs `"/"` listed explicitly. The catch-all pattern does not match the bare root, so the root would return an empty 200.
- Moving `globals.css` into `app/[locale]` requires the relative `@source` paths to gain one more `../`. Tailwind silently drops utilities when these paths are wrong.
- In shell commands, `pkill -f "next start -p 4102"` matches the shell's own command line and kills it. Use `"[n]ext start"`.
