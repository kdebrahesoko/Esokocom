// DevOps router (not app code): runs the whole Replit deployment in one container, like Replit does.
//
// The image runs `node --import ./site-router.mjs dist/index.mjs` (the API). This module loads first and
//   1. starts the Next.js site (esoko-next) as a child process on localhost:NEXT_PORT (loopback only), with
//      ESOKO_INTERNAL_API_BASE_URL pointing at this API (http://127.0.0.1:PORT/api/), as on Replit;
//   2. wraps http.createServer, so the server Express creates in app.listen() routes every request:
//        /api, /api/*            -> Express (the API), unchanged
//        NEXT_BASE_PATH/*        -> proxied to Next.js (default /esoko-next, Next's basePath)
//        /  (exactly)            -> redirect to ROOT_REDIRECT (default NEXT_BASE_PATH + "/"); "" disables it
//        any other GET/HEAD      -> the Vite site in STATIC_DIR (admin, legacy pages), index.html fallback
//   3. exits the container if Next.js dies, and stops Next.js when the container stops.
//
// Env: STATIC_DIR (Vite build), NEXT_DIR (Next app dir with .next/ and node_modules/), NEXT_PORT (3000),
// NEXT_BASE_PATH (/esoko-next), ROOT_REDIRECT. Each part is off when its env var is empty.
// When the devs move Next.js to "/" (basePath removed), set NEXT_BASE_PATH="" and route by path list instead.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const staticDir = process.env.STATIC_DIR;
const nextDir = process.env.NEXT_DIR;
const nextPort = Number(process.env.NEXT_PORT || 3000);
// "localhost", not 127.0.0.1: with -H 127.0.0.1 Next.js turns the app's locale rewrite into an absolute
// http://localhost:3000/... URL, treats it as external and redirects in a loop. Both sides resolve the same name.
const NEXT_HOST = "localhost";
const rawNextBase = (process.env.NEXT_BASE_PATH ?? "").replace(/\/+$/, "");
const nextBase = rawNextBase === "/" ? "" : rawNextBase;
const rootRedirect = process.env.ROOT_REDIRECT ?? (nextDir && nextBase ? `${nextBase}/` : "");

const log = (msg, extra = {}) =>
  console.log(JSON.stringify({ level: 30, time: Date.now(), name: "site-router", msg, ...extra }));

// ---------------------------------------------------------------- Next.js child process
let nextStartedAt = 0;
if (nextDir) {
  const apiPort = process.env.PORT || "8080";
  const nextBin = path.join(nextDir, "node_modules", "next", "dist", "bin", "next");
  const child = spawn(process.execPath, [nextBin, "start", "-H", NEXT_HOST, "-p", String(nextPort)], {
    cwd: nextDir,
    stdio: "inherit",
    env: {
      ...process.env,
      PORT: String(nextPort),
      ESOKO_INTERNAL_API_BASE_URL: process.env.ESOKO_INTERNAL_API_BASE_URL || `http://127.0.0.1:${apiPort}/api/`,
      NEXT_TELEMETRY_DISABLED: "1",
    },
  });
  nextStartedAt = Date.now();
  log("Next.js started", { pid: child.pid, port: nextPort, basePath: nextBase });
  let stopping = false;
  child.on("exit", (code, signal) => {
    if (stopping) return;
    log("Next.js exited, stopping the container", { code, signal });
    process.exit(1); // the orchestrator restarts the container
  });
  const stop = (sig) => {
    stopping = true;
    child.kill("SIGTERM");
    process.exit(sig === "SIGINT" ? 130 : 0);
  };
  process.on("SIGTERM", () => stop("SIGTERM"));
  process.on("SIGINT", () => stop("SIGINT"));
  process.on("exit", () => { if (!child.killed) child.kill("SIGTERM"); });
}

// ---------------------------------------------------------------- proxy to Next.js
const HOP = new Set(["connection", "keep-alive", "proxy-connection", "transfer-encoding", "upgrade", "te", "trailer"]);
const NOINDEX_RUNTIME = process.env.ESOKO_NOINDEX?.trim().toLowerCase() === "true";

function proxyToNext(req, res, attempt = 0) {
  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) if (!HOP.has(k)) headers[k] = v;
  const ip = req.socket.remoteAddress || "";
  headers["x-forwarded-for"] = req.headers["x-forwarded-for"] ? `${req.headers["x-forwarded-for"]}, ${ip}` : ip;
  headers["x-forwarded-proto"] ??= req.socket.encrypted ? "https" : "http";
  headers["x-forwarded-host"] ??= req.headers.host || "";

  const upstream = http.request(
    { host: NEXT_HOST, port: nextPort, method: req.method, path: req.url, headers },
    (up) => {
      const out = {};
      for (const [k, v] of Object.entries(up.headers)) if (!HOP.has(k)) out[k] = v;
      if (NOINDEX_RUNTIME) {
        out["x-robots-tag"] = "noindex, nofollow, noarchive";
      }
      res.writeHead(up.statusCode || 502, out);
      up.pipe(res);
    },
  );
  upstream.on("error", (err) => {
    // Next.js still booting (first ~seconds after start): retry briefly instead of failing the request.
    const bodiless = req.method === "GET" || req.method === "HEAD";
    if (bodiless && err.code === "ECONNREFUSED" && Date.now() - nextStartedAt < 60_000 && attempt < 40 && !res.headersSent) {
      setTimeout(() => proxyToNext(req, res, attempt + 1), 500);
      return;
    }
    if (!res.headersSent) {
      res.writeHead(502, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Bad gateway");
    } else res.destroy();
  });
  if (attempt === 0) req.pipe(upstream);
  else upstream.end(); // retries are GET/HEAD only, so there is no body to resend
}

// ---------------------------------------------------------------- Vite static site
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".map": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8", ".xml": "application/xml; charset=utf-8", ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif",
  ".webp": "image/webp", ".avif": "image/avif", ".ico": "image/x-icon", ".woff": "font/woff", ".woff2": "font/woff2",
  ".ttf": "font/ttf", ".otf": "font/otf", ".mp4": "video/mp4", ".webm": "video/webm", ".mp3": "audio/mpeg",
  ".pdf": "application/pdf",
};
const root = staticDir ? path.resolve(staticDir) : null;
const fileStat = (f) => { try { const s = fs.statSync(f); return s.isFile() ? s : null; } catch { return null; } };

function serveStatic(req, res, pathname) {
  let file = path.join(root, pathname); // normalises "..", then make sure we're still inside root
  if (file !== root && !file.startsWith(root + path.sep)) return false;
  let st = fileStat(file);
  if (!st) {
    if (path.extname(pathname)) { // a missing asset must not come back as index.html
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return true;
    }
    file = path.join(root, "index.html"); // client-side route, e.g. /admin/login
    st = fileStat(file);
    if (!st) return false;
  }
  const immutable = file.startsWith(path.join(root, "assets") + path.sep); // Vite's hashed build output
  res.writeHead(200, {
    "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream",
    "Content-Length": st.size,
    "Cache-Control": immutable ? "public, max-age=31536000, immutable" : "no-cache",
    "X-Content-Type-Options": "nosniff",
    ...(NOINDEX_RUNTIME ? { "X-Robots-Tag": "noindex, nofollow, noarchive" } : {}),
  });
  if (req.method === "HEAD") { res.end(); return true; }
  fs.createReadStream(file).on("error", () => res.destroy()).pipe(res);
  return true;
}

// ---------------------------------------------------------------- routing
// Returns true when it handled the request; false hands it to Express.
function isViteStaffPath(pathname) {
  return (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname.startsWith("/assets/") ||
    pathname === "/esoko-logo.png"
  );
}

function route(req, res) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    return false; // malformed URL: let Express answer
  }
  if (pathname === "/api" || pathname.startsWith("/api/")) return false;

  // Root Next.js mode (NEXT_BASE_PATH=""): /admin/* and Vite /assets/* go to STATIC_DIR,
  // legacy /esoko-next/* paths 301-redirect to /, and everything else goes to Next.js.
  if (nextDir && !nextBase) {
    if (pathname === "/esoko-next" || pathname.startsWith("/esoko-next/")) {
      const urlObj = new URL(req.url, "http://localhost");
      const targetPath = pathname.slice("/esoko-next".length) || "/";
      const location = `${targetPath}${urlObj.search}`;
      res.writeHead(301, { Location: location, "Cache-Control": "public, max-age=3600" });
      res.end();
      return true;
    }
    if (root && (req.method === "GET" || req.method === "HEAD") && isViteStaffPath(pathname)) {
      return serveStatic(req, res, pathname);
    }
    proxyToNext(req, res);
    return true;
  }

  // Prefixed preview mode (e.g. NEXT_BASE_PATH="/esoko-next").
  if (nextDir && nextBase && (pathname === nextBase || pathname.startsWith(`${nextBase}/`))) {
    proxyToNext(req, res);
    return true;
  }
  if (req.method !== "GET" && req.method !== "HEAD") return false;
  if (pathname === "/" && rootRedirect) {
    res.writeHead(302, { Location: rootRedirect, "Cache-Control": "no-cache" });
    res.end();
    return true;
  }
  return root ? serveStatic(req, res, pathname) : false;
}

if (root || nextDir) {
  const createServer = http.createServer;
  http.createServer = function (...args) {
    const i = args.findIndex((a) => typeof a === "function");
    if (i !== -1) {
      const handler = args[i];
      args[i] = function (req, res) {
        if (!route(req, res)) return handler.call(this, req, res);
      };
    }
    return createServer.apply(this, args);
  };
}
