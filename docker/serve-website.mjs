// DevOps workaround (not app code): serve the built website from the API's own HTTP server.
//
// The image runs `node --import ./serve-website.mjs dist/index.mjs`. This module loads first and wraps
// http.createServer, so the server Express creates in app.listen() answers:
//   - /api and /api/*                    -> Express, unchanged (the API)
//   - any other GET/HEAD                 -> a file from STATIC_DIR, or index.html for app routes (SPA fallback)
// One process, no proxy, no second port. Does nothing when STATIC_DIR is unset.
//
// Remove it (and the --import in the Dockerfile CMD) once artifacts/api-server/src/app.ts serves STATIC_DIR itself
// (snippet in docs/ci-cd.md). Until then it takes precedence for non-/api paths.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const staticDir = process.env.STATIC_DIR;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".pdf": "application/pdf",
};

if (staticDir) {
  const root = path.resolve(staticDir);
  const indexFile = path.join(root, "index.html");

  const fileStat = (file) => {
    try {
      const st = fs.statSync(file);
      return st.isFile() ? st : null;
    } catch {
      return null;
    }
  };

  // Returns true when it handled the request.
  const serveStatic = (req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") return false;
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    } catch {
      return false; // malformed URL: let Express answer
    }
    if (pathname === "/api" || pathname.startsWith("/api/")) return false;

    let file = path.join(root, pathname); // normalises "..", then make sure we're still inside root
    if (file !== root && !file.startsWith(root + path.sep)) return false;
    let st = fileStat(file);
    let status = 200;
    if (!st) {
      if (path.extname(pathname)) {
        status = 404; // a missing asset (e.g. /assets/old-hash.js) must not come back as index.html
        file = null;
      } else {
        file = indexFile; // client-side route, e.g. /products
        st = fileStat(indexFile);
        if (!st) return false;
      }
    }

    if (!file) {
      res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return true;
    }
    const immutable = file.startsWith(path.join(root, "assets") + path.sep); // Vite's hashed build output
    res.writeHead(status, {
      "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Content-Length": st.size,
      "Cache-Control": immutable ? "public, max-age=31536000, immutable" : "no-cache",
      "X-Content-Type-Options": "nosniff",
    });
    if (req.method === "HEAD") {
      res.end();
      return true;
    }
    fs.createReadStream(file)
      .on("error", () => res.destroy())
      .pipe(res);
    return true;
  };

  const createServer = http.createServer;
  http.createServer = function (...args) {
    const i = args.findIndex((a) => typeof a === "function");
    if (i !== -1) {
      const handler = args[i];
      args[i] = function (req, res) {
        if (!serveStatic(req, res)) return handler.call(this, req, res);
      };
    }
    return createServer.apply(this, args);
  };
}
