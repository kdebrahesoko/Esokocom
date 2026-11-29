/**
 * Compares English page HTML from two running servers (before and after a change),
 * ignoring only build-specific details: script payloads and hashed asset file names.
 *
 * Usage: node scripts/i18n/english-parity.mjs <baselineOrigin> <candidateOrigin>
 *   e.g. node scripts/i18n/english-parity.mjs http://localhost:4101 http://localhost:4102
 * Exits non-zero on any difference and prints the first differing region.
 */
const [baseline, candidate] = process.argv.slice(2);
if (!baseline || !candidate) {
  console.error("Usage: english-parity.mjs <baselineOrigin> <candidateOrigin>");
  process.exit(2);
}

export const ENGLISH_PATHS = [
  "/", "/company/", "/products-services/", "/sectors/", "/sectors/agriculture/", "/sectors/government/",
  "/solutions/insyt/", "/solutions/marketplace/", "/solutions/deployments/", "/solutions/ai-hub/",
  "/pricing/", "/demo/", "/careers/", "/resources/",
];

function normalize(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "<script/>")
    .replace(/\/_next\/static\/[^"'\s)]+/g, "/_next/static/*")
    .replace(/\/_next\/image\?[^"'\s]+/g, m => m.replace(/&amp;w=\d+&amp;q=\d+$/, ""))
    .replace(/ nonce="[^"]*"/g, "")
    .replace(/<link rel="(?:preload|stylesheet|modulepreload)"[^>]*\/?>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/(<script\/>)+/g, "<script/>")
    .replace(/_R_[A-Za-z0-9]+_/g, "_R_id_") // React useId values depend on tree depth only
    .replace(/>\s+</g, "><");
}
function visibleText(html) {
  return normalize(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

/** Flattens CSS into "at-rule context > selector { declarations }" strings. */
function flattenCss(css) {
  const out = [];
  const stack = [];
  let buffer = "";
  for (const ch of css.replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (ch === "{") { stack.push(buffer.trim().replace(/\s+/g, " ")); buffer = ""; }
    else if (ch === "}") {
      const head = stack.pop();
      const body = buffer.trim().replace(/\s+/g, " ");
      if (body) out.push(`${stack.join(" > ")}${stack.length ? " > " : ""}${head} { ${body} }`);
      buffer = "";
    } else if (ch === ";" && stack.length === 0) { buffer = ""; }
    else buffer += ch;
  }
  return out;
}

/** All CSS rules a page loads, as a sorted set, so hashed file names and chunking don't matter. */
async function cssRules(origin, html) {
  const hrefs = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m => m[1].replace(/&amp;/g, "&"));
  const sheets = await Promise.all(hrefs.map(async href => (await fetch(new URL(href, origin))).text()));
  return [...new Set(flattenCss(sheets.join("\n")))].sort();
}

/**
 * New rules are allowed only if they cannot affect English pages: rules scoped to
 * non-English documents, or utilities whose class names the English markup never uses.
 */
function harmlessAddition(rule, html) {
  const selector = rule.slice(0, rule.indexOf(" {")).split(" > ").pop();
  if (/:not\(:lang\(en\)\)/.test(selector)) return true;
  const classes = [...selector.matchAll(/\.((?:\\.|[\w-])+)/g)].map(m => m[1].replace(/\\(.)/g, "$1"));
  if (!classes.length) return false;
  const used = new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap(m => m[1].replace(/&amp;/g, "&").split(/\s+/)));
  return classes.some(name => !used.has(name));
}

let failures = 0;
for (const page of ENGLISH_PATHS) {
  const [a, b] = await Promise.all([baseline, candidate].map(async origin => {
    const response = await fetch(`${origin}/esoko-next${page}`, { redirect: "manual" });
    return { status: response.status, html: await response.text() };
  }));
  const na = normalize(a.html);
  const nb = normalize(b.html);
  const sameText = visibleText(a.html) === visibleText(b.html);
  const [ca, cb] = await Promise.all([cssRules(baseline, a.html), cssRules(candidate, b.html)]);
  const onlyBefore = ca.filter(r => !cb.includes(r));
  const onlyAfter = cb.filter(r => !ca.includes(r) && !harmlessAddition(r, b.html));
  if (onlyBefore.length || onlyAfter.length) {
    failures++;
    console.log(`DIFF ${page} CSS: ${onlyBefore.length} rules only before, ${onlyAfter.length} only after`);
    console.log(`  e.g. before: ${onlyBefore.slice(0, 3).join(" } ")}`);
    console.log(`  e.g. after:  ${onlyAfter.slice(0, 3).join(" } ")}`);
  }
  if (a.status === b.status && na === nb) {
    console.log(`ok   ${page} (${a.status}, identical markup${onlyBefore.length || onlyAfter.length ? "" : " and CSS"})`);
    continue;
  }
  failures++;
  let i = 0;
  while (i < na.length && na[i] === nb[i]) i++;
  console.log(`DIFF ${page} status ${a.status}/${b.status}; visible text ${sameText ? "identical" : "differs"}`);
  console.log(`  before: …${na.slice(Math.max(0, i - 160), i + 240)}…`);
  console.log(`  after:  …${nb.slice(Math.max(0, i - 160), i + 240)}…`);
}
console.log(failures ? `${failures} page(s) differ` : `All ${ENGLISH_PATHS.length} English pages identical`);
process.exit(failures ? 1 : 0);
