/**
 * Collects the English interface and page text that the translation runtime can
 * translate, per source file, plus each page's import closure.
 *
 * Output: translations/extracted.json
 *   { files: { "src/...": ["English text", ...] }, pages: { id: { title, entry, files } }, siteWide: [...] }
 *
 * Usage (from artifacts/esoko-next): node scripts/i18n/extract.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ts = require("typescript");
// fileURLToPath, not URL.pathname: on Windows pathname is "/C:/...", which resolves to "C:\C:\...".
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SRC = path.join(ROOT, "src");
const DESIGN_SYSTEM_SRC = path.resolve(ROOT, "../esoko-design-system/src");
const APP = path.join(SRC, "app", "[locale]");

export const PAGES = [
  { id: "home", title: "Homepage", url: "/", entries: ["page.tsx"] },
  { id: "company", title: "Company (About Esoko)", url: "/company/", entries: ["company/page.tsx"] },
  { id: "products-services", title: "Products & Services", url: "/products-services/", entries: ["products-services/page.tsx"] },
  { id: "sectors", title: "Sectors (overview and each sector page)", url: "/sectors/", entries: ["sectors/page.tsx", "sectors/[slug]/page.tsx", "sectors/[slug]/not-found.tsx"] },
  { id: "solutions", title: "Solutions (Insyt, Survey, Messaging, Content, Marketplace, Deployments and other solution pages)", url: "/solutions/insyt/", entries: ["solutions/[slug]/page.tsx", "solutions/[slug]/not-found.tsx"] },
  { id: "ai-hub", title: "AI Hub", url: "/solutions/ai-hub/", entries: ["solutions/ai-hub/page.tsx"] },
  { id: "pricing", title: "Pricing", url: "/pricing/", entries: ["pricing/page.tsx"] },
  { id: "demo", title: "Book a Demo", url: "/demo/", entries: ["demo/page.tsx"] },
  { id: "careers", title: "Careers (page interface only; vacancy content comes from the CMS)", url: "/careers/", entries: ["careers/page.tsx", "careers/[id]/page.tsx", "careers/layout.tsx", "careers/not-found.tsx", "careers/error.tsx", "careers/loading.tsx"] },
  { id: "resources", title: "Resources (page interface only; articles come from the CMS)", url: "/resources/", entries: ["resources/page.tsx", "resources/[type]/page.tsx", "resources/[type]/[slug]/page.tsx", "resources/layout.tsx", "resources/not-found.tsx", "resources/error.tsx"] },
];
export const SITE_WIDE = { id: "site-wide", title: "Site-wide: navigation, footer, assistant and contact buttons", url: "/", entries: ["layout.tsx"] };

const TEXT_ATTRS = new Set(["alt", "aria-label", "title", "placeholder", "aria-description", "aria-roledescription", "aria-valuetext"]);
const DENY_ATTRS = new Set(["className", "href", "src", "id", "key", "type", "role", "rel", "target", "variant", "size", "sizes", "as", "name", "method", "action", "autoComplete", "inputMode", "d", "viewBox", "fill", "stroke", "style", "htmlFor", "aria-controls", "aria-labelledby", "aria-describedby", "aria-live", "aria-hidden", "aria-current", "aria-haspopup", "lang", "hrefLang", "dir", "loading", "decoding", "fetchPriority", "mode", "layout", "pattern", "accept", "encType", "preload", "poster", "allow", "referrerPolicy", "sandbox", "srcSet", "media", "crossOrigin", "integrity", "translate", "tabIndex", "inputClassName", "wrapperClassName", "contentClassName", "imageClassName", "objectPosition", "icon", "image", "tone", "color", "theme", "align", "side", "orientation", "strokeWidth", "strokeLinecap", "strokeLinejoin", "xmlns", "transform", "position", "itemProp", "itemType", "spellCheck", "autoCapitalize", "enterKeyHint", "form", "list", "slot", "nonce", "charSet", "content", "property", "httpEquiv", "frameBorder", "scrolling"]);
const DENY_KEYS = new Set(["className", "href", "src", "image", "images", "slug", "id", "icon", "url", "color", "bg", "key", "type", "path", "testId", "variant", "accent", "gradient", "iconBg", "iconColor", "tone", "theme", "imageClass", "objectPosition", "position", "hash", "anchor", "query", "method", "mime", "format", "kind", "style", "logo", "avatar", "photo", "poster", "video", "videoId", "youtubeId", "embed", "file", "dataset", "linkedin", "linkedIn", "email", "phone", "tel", "whatsapp", "code", "locale", "lang", "status", "category", "tag", "sizes", "width", "height", "ratio", "fit", "align", "layout", "mode", "hrefLang", "dir", "ring", "border", "shadow", "badgeClass", "cardClass", "textClass", "chip", "chipClass", "imageAlt", "imagePosition", "focus", "crop", "testid", "dataTestId", "ctaHref", "secondaryHref", "primaryHref", "launchUrl", "footerHref", "overviewHref", "externalUrl", "heroImage", "cardImage", "thumbnail", "fallback", "fallbackImage", "socialImage", "ogImage"]);
const DENY_CALLS = new Set(["cn", "clsx", "twMerge", "cva", "require", "import", "getElementById", "querySelector", "querySelectorAll", "addEventListener", "removeEventListener", "fetch", "log", "warn", "error", "info", "debug", "Error", "TypeError", "URL", "URLSearchParams", "get", "set", "has", "delete", "getAll", "append", "matchMedia", "setAttribute", "getAttribute", "removeAttribute", "createElement", "includes", "startsWith", "endsWith", "split", "join", "replace", "replaceAll", "test", "exec", "match", "RegExp", "padStart", "localeCompare", "toLocaleDateString", "toLocaleString", "DateTimeFormat", "NumberFormat", "Intl", "notFound", "redirect", "siteHref", "existingSiteHref", "resolveImageUrl", "encodeURIComponent", "decodeURIComponent", "scrollIntoView", "dispatchEvent", "CustomEvent", "Event", "getItem", "setItem", "removeItem", "postMessage", "open", "assign", "useState", "useRef", "createContext", "z", "string", "enum", "literal", "object", "number", "boolean", "array", "refine", "regex", "min", "max", "email", "url", "uuid", "describe", "it", "header", "headers", "cookie", "cookies"]);
const SINGLE_CLASSES = new Set(["flex", "grid", "hidden", "block", "inline", "relative", "absolute", "fixed", "sticky", "static", "container", "truncate", "uppercase", "lowercase", "capitalize", "italic", "underline", "group", "peer", "rounded", "border", "shadow", "transition", "contents", "isolate", "grow", "shrink", "invisible", "visible", "antialiased", "prose", "sr-only", "inset-0", "mx-auto", "w-full", "h-full"]);

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", rsquo: "\u2019", lsquo: "\u2018", rdquo: "\u201d", ldquo: "\u201c", mdash: "\u2014", ndash: "\u2013", hellip: "\u2026", middot: "\u00b7", copy: "\u00a9", reg: "\u00ae", trade: "\u2122", rarr: "\u2192", larr: "\u2190", times: "\u00d7", bull: "\u2022", eacute: "\u00e9", deg: "\u00b0" };
function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") return String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return ENTITIES[e] ?? m;
  });
}
/** Same normalisation as the runtime's textKey. */
export function normalize(text) {
  return text.trim().replace(/\s+/g, " ");
}

function looksLikeClassList(text) {
  const tokens = text.split(/\s+/).filter(Boolean);
  if (!tokens.every(t => /^[a-z0-9:\-[\]/.%#()_!&>=,'"@*+~]+$/.test(t))) return false;
  const classy = tokens.filter(t => /[-:[\]/]/.test(t) || SINGLE_CLASSES.has(t)).length;
  return classy / tokens.length >= 0.5;
}

export function isProse(raw) {
  const text = normalize(raw);
  if (!text || !/\p{L}/u.test(text)) return false;
  if (/^(https?:|mailto:|tel:|\/|#|\.\.?\/|data:|www\.)/i.test(text) || text.includes("://")) return false;
  if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(text)) return false;
  if (/\.(webp|jpe?g|png|svg|gif|avif|pdf|mp4|webm|css|tsx?|mjs|json|ico)(\?.*)?$/i.test(text)) return false;
  if (/^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)$/.test(text)) return false;
  if (/^(rgba?|hsla?|var|calc|url|linear-gradient|radial-gradient)\(/i.test(text)) return false;
  if (/^#[0-9a-f]{3,8}$/i.test(text)) return false;
  if (/^[\d\s.,:%x+\-–/()]+[a-z]{0,3}$/i.test(text) && !/[a-z]{4,}/i.test(text)) return false; // numbers, sizes, 30px
  if (!/\s/.test(text) && /^[a-z]/.test(text)) return false; // identifiers, slugs, single lowercase tokens
  if (!/\s/.test(text) && /^[A-Za-z]+[A-Z_][A-Za-z_]*$/.test(text) && /[a-z][A-Z]/.test(text) && !/^[A-Z][a-z]+[A-Z]/.test(text)) return false; // camelCase
  if (/^[A-Z0-9_]+$/.test(text) && text.includes("_")) return false; // CONSTANT_NAMES
  if (looksLikeClassList(text)) return false;
  if (/^(use client|use server|server-only)$/.test(text)) return false;
  return true;
}

function calleeName(call) {
  const e = call.expression;
  if (ts.isIdentifier(e)) return e.text;
  if (ts.isPropertyAccessExpression(e)) return e.name.text;
  return "";
}

function extractFile(file) {
  const code = fs.readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const found = new Set();
  const imports = [];
  const add = text => { const n = normalize(text); if (isProse(n)) found.add(n); };

  function stringAllowed(node) {
    let child = node;
    let parent = node.parent;
    // Walk through wrappers that keep the string as a value.
    while (parent && (ts.isParenthesizedExpression(parent) || ts.isConditionalExpression(parent) && parent.condition !== child || ts.isBinaryExpression(parent) && (parent.operatorToken.kind === ts.SyntaxKind.BarBarToken || parent.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken || parent.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) || ts.isAsExpression(parent) || ts.isSatisfiesExpression?.(parent) || ts.isTemplateSpan(parent) || ts.isTemplateExpression(parent) || ts.isJsxExpression(parent) && !ts.isJsxAttribute(parent.parent))) {
      if (ts.isJsxExpression(parent)) return true; // {"text"} as a JSX child
      child = parent; parent = parent.parent;
    }
    if (!parent) return true;
    if (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent) || ts.isExternalModuleReference(parent) || ts.isImportTypeNode?.(parent) || ts.isLiteralTypeNode(parent)) return false;
    if (ts.isExpressionStatement(parent)) return false; // "use client"
    if (ts.isCaseClause(parent) || ts.isElementAccessExpression(parent)) return false;
    if (ts.isBinaryExpression(parent)) return false; // comparisons and concatenations with code
    if (ts.isJsxExpression(parent) && ts.isJsxAttribute(parent.parent)) parent = parent.parent;
    if (ts.isJsxAttribute(parent)) {
      const name = parent.name.getText(sf);
      if (TEXT_ATTRS.has(name)) return true;
      if (DENY_ATTRS.has(name) || name.startsWith("data-") || name.startsWith("on") || /ClassName$|Class$|Href$|Url$|Src$|Id$|Image$|Icon$/.test(name)) return false;
      return true;
    }
    if (ts.isPropertyAssignment(parent) && parent.initializer === child) {
      const key = parent.name.getText(sf).replace(/^["']|["']$/g, "");
      if (DENY_KEYS.has(key) || /ClassName$|Class$|Href$|Url$|Src$|Id$|Image$|Icon$|Color$|Bg$|Path$|Slug$|Key$|Type$/.test(key)) return false;
      return true;
    }
    if (ts.isPropertyAssignment(parent) && parent.name === child) return false;
    if (ts.isCallExpression(parent) || ts.isNewExpression(parent)) {
      return !DENY_CALLS.has(calleeName(parent));
    }
    if (ts.isVariableDeclaration(parent)) {
      const name = parent.name.getText(sf);
      return !/(CLASS|Class|HREF|Href|URL|Url|SRC|Src|PATH|Path|ID$|Id$|KEY|Key$|IMAGE|Image$|COLOR|Color$|SELECTOR|Selector|COOKIE|STORAGE|EVENT|ROUTE|BASE)/.test(name);
    }
    if (ts.isParameter(parent) || ts.isEnumMember(parent) || ts.isPropertyDeclaration(parent) || ts.isComputedPropertyName(parent)) return false;
    return true;
  }

  function visit(node) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      const spec = node.moduleSpecifier;
      if (spec && ts.isStringLiteral(spec)) imports.push(spec.text);
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) {
      imports.push(node.arguments[0].text);
    }
    if (ts.isJsxText(node)) {
      add(decodeEntities(node.text));
    } else if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      if (stringAllowed(node)) add(node.text);
    } else if (ts.isTemplateExpression(node)) {
      // `text ${x} more`: each fixed part may render on its own only when used as JSX children; skip.
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);
  return { strings: [...found], imports };
}

function resolveImport(fromFile, spec) {
  let base;
  if (spec.startsWith("@/")) base = path.join(SRC, spec.slice(2));
  else if (spec.startsWith("@workspace/esoko-design-system/")) base = path.join(DESIGN_SYSTEM_SRC, spec.slice("@workspace/esoko-design-system/".length));
  else if (spec.startsWith(".")) base = path.resolve(path.dirname(fromFile), spec);
  else return null;
  for (const candidate of [base, `${base}.tsx`, `${base}.ts`, path.join(base, "index.tsx"), path.join(base, "index.ts")]) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile() && /\.(tsx?|json)$/.test(candidate)) return candidate;
  }
  return null;
}

const cache = new Map();
function info(file) {
  if (!cache.has(file)) cache.set(file, file.endsWith(".json") ? { strings: [], imports: [] } : extractFile(file));
  return cache.get(file);
}
function closure(entries) {
  const seen = new Set();
  const stack = [...entries];
  while (stack.length) {
    const file = stack.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    for (const spec of info(file).imports) {
      const resolved = resolveImport(file, spec);
      if (resolved && (resolved.startsWith(SRC) || resolved.startsWith(DESIGN_SYSTEM_SRC)) && !resolved.includes(`${path.sep}i18n${path.sep}`)) stack.push(resolved);
    }
  }
  return [...seen];
}

const rel = file => path.relative(ROOT, file);
function collect(entries, exclude = new Set()) {
  const files = closure(entries.map(e => path.join(APP, e)).filter(f => fs.existsSync(f))).filter(f => !exclude.has(f)).sort();
  const strings = [];
  const seen = new Set();
  for (const file of files) for (const s of info(file).strings) if (!seen.has(s)) { seen.add(s); strings.push(s); }
  return { files: files.map(rel), strings };
}

export function extractAll() {
  const siteFiles = new Set(closure([path.join(APP, SITE_WIDE.entries[0])]));
  const siteWide = collect(SITE_WIDE.entries);
  const siteStrings = new Set(siteWide.strings);
  const pages = {};
  for (const page of PAGES) {
    const result = collect(page.entries, siteFiles);
    pages[page.id] = { ...page, files: result.files, strings: result.strings.filter(s => !siteStrings.has(s)) };
  }
  return { siteWide: { ...SITE_WIDE, ...siteWide }, pages };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const result = extractAll();
  const all = new Set([...result.siteWide.strings, ...Object.values(result.pages).flatMap(p => p.strings)]);
  fs.mkdirSync(path.join(ROOT, "translations"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, "translations", "extracted.json"), JSON.stringify(result, null, 2) + "\n");
  console.log(`site-wide: ${result.siteWide.strings.length}`);
  for (const [id, page] of Object.entries(result.pages)) console.log(`${id}: ${page.strings.length} strings from ${page.files.length} files`);
  console.log(`total unique: ${all.size}`);
}
