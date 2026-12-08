# esokocom-api: the Express API (artifacts/api-server). Build context = repo root (pnpm workspace).
# Used for development (:alpha), main and v* release builds by the JSL (artifacts/api-server/Jenkinsfile).

# Build: install the API and its workspace deps, bundle with esbuild, then make a self-contained copy
# with production node_modules only (esbuild leaves @google-cloud/* and a few others external).
FROM esoko/node:24-build AS build
ENV CI=true
COPY . .
RUN pnpm install --frozen-lockfile --ignore-scripts --filter "@workspace/api-server..." \
 && pnpm --filter @workspace/api-server run build \
 && pnpm --filter @workspace/api-server deploy --prod --legacy /out

# Runtime: hardened esoko/node:24 (uid 1000, tini, no npm/pnpm). Same command as the Replit deployment.
FROM esoko/node:24
ENV NODE_ENV=production \
    PORT=8080
COPY --from=build /out/package.json ./
COPY --from=build /out/node_modules ./node_modules
COPY --from=build /app/artifacts/api-server/dist ./dist
EXPOSE 8080
CMD ["node", "--enable-source-maps", "dist/index.mjs"]
