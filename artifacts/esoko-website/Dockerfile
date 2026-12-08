# esokocom-web: the public website (artifacts/esoko-website), a static Vite build. Build context = repo
# root (pnpm workspace). Used for development (:alpha), main and v* release builds by the JSL.

# Build: vite needs PORT and BASE_PATH set (vite.config.ts throws without them); BASE_PATH=/ as on Replit.
FROM esoko/node:24-build AS build
ENV CI=true
COPY . .
RUN pnpm install --frozen-lockfile --ignore-scripts --filter "@workspace/esoko-website..." \
 && NODE_ENV=production PORT=8080 BASE_PATH=/ pnpm --filter @workspace/esoko-website run build

# Runtime: hardened esoko/nginx (uid 101, port 8080, SPA fallback to index.html, /healthz, long cache
# for /assets/). /api is a separate service (esokocom-api), routed by the ingress, not by this image.
FROM esoko/nginx:1.30
COPY --from=build /app/artifacts/esoko-website/dist/public /usr/share/nginx/html
