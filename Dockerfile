# esokocom: one container serving the Next.js public site at /, Express API at /api, and Vite admin at /admin:
#   /api, /api/*     -> API server (Express, port 8080, the container's only public port)
#   /admin, /admin/* -> Vite staff admin SPA (esoko-website in /app/public, plus its /assets/* bundle)
#   everything else  -> Next.js public site (esoko-next at /, internal localhost:3000)
# docker/site-router.mjs (preloaded into the API process) does the routing and runs Next.js as a child process.
# Build context = repo root (pnpm workspace). Used by the JSL for development (:alpha), main and v* tags.

FROM esoko/node:24-build AS build
ENV CI=true NEXT_TELEMETRY_DISABLED=1
# Next.js pre-renders pages at build time and bakes this origin into their canonical/social links. The same
# image runs on QA and prod, so it's the production origin; each environment sets its own at runtime too.
ARG ESOKO_PUBLIC_SITE_URL=https://www.esoko.com
ARG BASE_PATH=""
COPY . .
# Install the three apps and their workspace deps (no lifecycle scripts, lockfile unchanged, as in CLAUDE.md),
# build them, then make self-contained production copies of the API and the Next.js app.
# Turbopack loads some server deps (e.g. postcss for sanitize-html) via hashed links in .next/node_modules that point
# at the monorepo root's pnpm store; the loop re-points them at the production copy's own store (/out-web/node_modules).
RUN pnpm install --frozen-lockfile --ignore-scripts \
      --filter "@workspace/api-server..." --filter "@workspace/esoko-website..." --filter "@workspace/esoko-next..." \
 && NODE_ENV=production PORT=8080 BASE_PATH=/ pnpm --filter @workspace/esoko-website run build \
 && pnpm --filter @workspace/api-server run build \
 && NODE_ENV=production BASE_PATH="$BASE_PATH" NEXT_PUBLIC_BASE_PATH="$BASE_PATH" ESOKO_PUBLIC_SITE_URL="$ESOKO_PUBLIC_SITE_URL" pnpm --filter @workspace/esoko-next run build \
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
    NEXT_BASE_PATH="" \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=build /out/package.json ./
COPY --from=build /out/node_modules ./node_modules
COPY --from=build /app/artifacts/api-server/dist ./dist
COPY --from=build /app/artifacts/esoko-website/dist/public ./public
COPY --from=build --chown=1000:1000 /out-web ./web
COPY docker/site-router.mjs ./
EXPOSE 8080
CMD ["node", "--enable-source-maps", "--import", "./site-router.mjs", "dist/index.mjs"]
