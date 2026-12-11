/**
 * Go-Live smoke verifier for a running esokocom deployment (local Docker, QA, or production).
 *
 * Usage:
 *   pnpm --filter @workspace/scripts run verify-golive -- --url https://www.esoko.com
 *   pnpm --filter @workspace/scripts run verify-golive -- --url https://qa-esokocom.esoko.com --expect-noindex
 *   pnpm --filter @workspace/scripts run verify-golive -- --url http://localhost:8080 --check-legacy-redirect
 */

interface CheckResult {
  name: string;
  ok: boolean;
  detail: string;
}

function parseArgs(argv: string[]) {
  let baseUrl = process.env.VERIFY_URL ?? "http://127.0.0.1:8080";
  let expectNoindex = false;
  let checkLegacyRedirect = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--url" && argv[i + 1]) {
      baseUrl = argv[++i];
    } else if (arg === "--expect-noindex") {
      expectNoindex = true;
    } else if (arg === "--check-legacy-redirect") {
      checkLegacyRedirect = true;
    }
  }
  return {
    baseUrl: baseUrl.replace(/\/+$/, ""),
    expectNoindex,
    checkLegacyRedirect,
  };
}

async function fetchNoRedirect(url: string): Promise<Response> {
  return fetch(url, {
    redirect: "manual",
    headers: { "User-Agent": "esoko-golive-verifier/1.0" },
  });
}

async function main() {
  const { baseUrl, expectNoindex, checkLegacyRedirect } = parseArgs(process.argv.slice(2));
  const results: CheckResult[] = [];

  // 1. Express API health check
  try {
    const res = await fetchNoRedirect(`${baseUrl}/api/healthz`);
    const body = await res.json().catch(() => null) as { status?: string } | null;
    const ok = res.status === 200 && body?.status === "ok";
    results.push({
      name: "GET /api/healthz",
      ok,
      detail: `HTTP ${res.status} ${JSON.stringify(body)}`,
    });
  } catch (err) {
    results.push({ name: "GET /api/healthz", ok: false, detail: String(err) });
  }

  // 2. Root homepage + X-Robots-Tag header check
  try {
    const res = await fetchNoRedirect(`${baseUrl}/`);
    const robotsHeader = res.headers.get("x-robots-tag") ?? "";
    const html = await res.text();
    const hasNoindexHeader = robotsHeader.toLowerCase().includes("noindex");
    const robotsOk = expectNoindex ? hasNoindexHeader : !hasNoindexHeader;
    const ok = res.status === 200 && html.includes("Esoko") && robotsOk;
    results.push({
      name: "GET / (homepage + robots)",
      ok,
      detail: `HTTP ${res.status}, X-Robots-Tag="${robotsHeader || "(none)"}" (expectNoindex=${expectNoindex})`,
    });
  } catch (err) {
    results.push({ name: "GET / (homepage + robots)", ok: false, detail: String(err) });
  }

  // 3. Key public Next.js routes
  const publicRoutes = [
    "/company/",
    "/products-services/",
    "/sectors/",
    "/pricing/",
    "/careers/",
    "/resources/",
    "/weather/",
  ];

  for (const route of publicRoutes) {
    try {
      const res = await fetchNoRedirect(`${baseUrl}${route}`);
      const ok = res.status === 200;
      results.push({ name: `GET ${route}`, ok, detail: `HTTP ${res.status}` });
    } catch (err) {
      results.push({ name: `GET ${route}`, ok: false, detail: String(err) });
    }
  }

  // 4. Static site asset served at root
  try {
    const res = await fetchNoRedirect(`${baseUrl}/site-assets/esoko-logo.png`);
    const ct = res.headers.get("content-type") ?? "";
    const ok = res.status === 200 && ct.startsWith("image/");
    results.push({
      name: "GET /site-assets/esoko-logo.png",
      ok,
      detail: `HTTP ${res.status} (${ct || "no content-type"})`,
    });
  } catch (err) {
    results.push({ name: "GET /site-assets/esoko-logo.png", ok: false, detail: String(err) });
  }

  // 5. Vite staff admin SPA at /admin/login
  try {
    const res = await fetchNoRedirect(`${baseUrl}/admin/login`);
    const html = await res.text();
    const ok = res.status === 200 && html.includes("<div id=\"root\">");
    results.push({
      name: "GET /admin/login (Vite admin SPA)",
      ok,
      detail: `HTTP ${res.status}`,
    });
  } catch (err) {
    results.push({ name: "GET /admin/login (Vite admin SPA)", ok: false, detail: String(err) });
  }

  // 6. Optional legacy /esoko-next/* -> / 301 redirect check
  if (checkLegacyRedirect) {
    try {
      const res = await fetchNoRedirect(`${baseUrl}/esoko-next/careers/?dept=tech`);
      const loc = res.headers.get("location") ?? "";
      const ok = res.status === 301 && loc === "/careers/?dept=tech";
      results.push({
        name: "GET /esoko-next/careers/?dept=tech (301 redirect)",
        ok,
        detail: `HTTP ${res.status} -> Location: ${loc || "(none)"}`,
      });
    } catch (err) {
      results.push({ name: "GET /esoko-next/careers/?dept=tech", ok: false, detail: String(err) });
    }
  }

  console.log(`\nGo-Live verification for ${baseUrl}\n`);
  let failed = 0;
  for (const r of results) {
    const badge = r.ok ? "PASS" : "FAIL";
    if (!r.ok) failed++;
    console.log(`  [${badge}] ${r.name} — ${r.detail}`);
  }
  console.log(`\nSummary: ${results.length - failed}/${results.length} checks passed.\n`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
