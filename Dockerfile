# esokocom: the whole Replit deployment in one image, routed like Replit does:
#   /api           -> API server (Express, port 8080, the container's only public port)
#   /esoko-next/*  -> the new public site (Next.js, esoko-next; internal localhost:3000)
#   /              -> redirect to /esoko-next/
#   everything else (admin, legacy pages) -> the Vite site (esoko-website)
# docker/site-router.mjs (preloaded into the API process) does the routing and runs Next.js as a child process.
# Build context = repo root (pnpm workspace). Used by the JSL for development (:alpha), main and v* tags.

FROM esoko/node:24-build AS build
ENV CI=true NEXT_TELEMETRY_DISABLED=1
# Next.js pre-renders pages at build time and bakes this origin into their canonical/social links. The same
# image runs on QA and prod, so it's the production origin; each environment sets its own at runtime too.
ARG ESOKO_PUBLIC_SITE_URL=https://www.esoko.com
COPY . .
# STOPGAP until the 8 sector images are committed to attached_assets/ (where vite's @assets alias
# points): fill in any that are missing from the same-named copies in the Next preview. Files that
# are committed always win. Remove this step once attached_assets/sector-*.webp is in git.
RUN mkdir -p attached_assets \
 && for f in artifacts/esoko-next/public/site-assets/sector-*.webp; do \
      [ -e "attached_assets/${f##*/}" ] || { cp "$f" attached_assets/ && echo "stopgap: using $f"; }; \
    done
# Install the three apps and their workspace deps (no lifecycle scripts, lockfile unchanged, as in CLAUDE.md),
# build them, then make self-contained production copies of the API and the Next.js app.
# Turbopack loads some server deps (e.g. postcss for sanitize-html) via hashed links in .next/node_modules that point
# at the monorepo root's pnpm store; the loop re-points them at the production copy's own store (/out-web/node_modules).
RUN pnpm install --frozen-lockfile --ignore-scripts \
      --filter "@workspace/api-server..." --filter "@workspace/esoko-website..." --filter "@workspace/esoko-next..." \
 && NODE_ENV=production PORT=8080 BASE_PATH=/ pnpm --filter @workspace/esoko-website run build \
 && pnpm --filter @workspace/api-server run build \
 && NODE_ENV=production ESOKO_PUBLIC_SITE_URL="$ESOKO_PUBLIC_SITE_URL" pnpm --filter @workspace/esoko-next run build \
 && rm -rf artifacts/esoko-next/.next/cache \
 && pnpm --filter @workspace/api-server deploy --prod --legacy /out \
 && pnpm --filter @workspace/esoko-next deploy --prod --legacy /out-web \
 && cp -r artifacts/esoko-next/.next /out-web/.next \
 && for l in /out-web/.next/node_modules/*; do \
      [ -L "$l" ] || continue; \
      s=$(readlink "$l"); s=${s#*node_modules/.pnpm/}; \
      [ -e "/out-web/node_modules/.pnpm/$s" ] || { echo "Turbopack external $l: /out-web/node_modules/.pnpm/$s missing"; exit 1; }; \
      ln -sfn "../../node_modules/.pnpm/$s" "$l"; \
    done

# Runtime: hardened esoko/node:24 (uid 1000, tini, no npm/pnpm). One container, two Node processes.
FROM esoko/node:24
ENV NODE_ENV=production \
    PORT=8080 \
    STATIC_DIR=/app/public \
    NEXT_DIR=/app/web \
    NEXT_PORT=3000 \
    NEXT_BASE_PATH=/esoko-next \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=build /out/package.json ./
COPY --from=build /out/node_modules ./node_modules
COPY --from=build /app/artifacts/api-server/dist ./dist
COPY --from=build /app/artifacts/esoko-website/dist/public ./public
COPY --from=build --chown=1000:1000 /out-web ./web
COPY docker/site-router.mjs ./
EXPOSE 8080
CMD ["node", "--enable-source-maps", "--import", "./site-router.mjs", "dist/index.mjs"]
