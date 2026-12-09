# esokocom: one image for the public website and the API, like the single Replit deployment.
# The Express API serves /api and, with STATIC_DIR set, the built website for every other path.
# Build context = repo root (pnpm workspace). Used by the JSL for development (:alpha), main and v* tags.

# Build: install both apps and their workspace deps (no lifecycle scripts, lockfile unchanged, as in
# CLAUDE.md), build the website (vite needs PORT and BASE_PATH) and the API (esbuild), then make a
# self-contained copy of the API with production node_modules only.
FROM esoko/node:24-build AS build
ENV CI=true
COPY . .
RUN pnpm install --frozen-lockfile --ignore-scripts \
      --filter "@workspace/api-server..." --filter "@workspace/esoko-website..." \
 && NODE_ENV=production PORT=8080 BASE_PATH=/ pnpm --filter @workspace/esoko-website run build \
 && pnpm --filter @workspace/api-server run build \
 && pnpm --filter @workspace/api-server deploy --prod --legacy /out

# Runtime: hardened esoko/node:24 (uid 1000, tini, no npm/pnpm). One process on port 8080.
FROM esoko/node:24
ENV NODE_ENV=production \
    PORT=8080 \
    STATIC_DIR=/app/public
COPY --from=build /out/package.json ./
COPY --from=build /out/node_modules ./node_modules
COPY --from=build /app/artifacts/api-server/dist ./dist
COPY --from=build /app/artifacts/esoko-website/dist/public ./public
EXPOSE 8080
CMD ["node", "--enable-source-maps", "dist/index.mjs"]
