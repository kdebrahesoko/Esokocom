import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";

const original = path.resolve("artifacts/esoko-website/src");
const migrated = path.resolve("artifacts/esoko-next/src");
const read = file => fs.readFileSync(file, "utf8");
const tree = file => ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const clean = value => JSON.parse(JSON.stringify(value).replaceAll("/esoko-next/site-assets/", "ASSETS/"));
const icons = new Proxy({}, { get: (_target, name) => String(name) });
const stub = new Proxy(() => null, { get: (_target, name) => name === "motion" ? icons : () => null });

/** Isolated transpilation: imports are stubs, never the API, database or real app. */
function data(file, names = []) {
  const exports = {};
  const source = read(file).replaceAll("import.meta.env.BASE_URL", '"/"') +
    names.map(name => `\nexports.${name} = ${name};`).join("");
  const compiled = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX,
    esModuleInterop: true, target: ts.ScriptTarget.ES2022,
  } }).outputText;
  vm.runInNewContext(compiled, {
    exports,
    require: name => name === "lucide-react" ? icons :
      name.startsWith("@assets/") ? `ASSETS/${path.basename(name)}` : stub,
  }, { timeout: 1000, filename: file });
  return clean(exports);
}

for (const [file, name] of [["sectors.ts", "SECTORS_DATA"], ["solutions.ts", "SOLUTIONS_DATA"]]) {
  test(`${name}: source parity is preserved except the approved DCaaS service replacement`, () => {
    const source = data(path.join(original, "data", file))[name];
    const next = data(path.join(migrated, "data", file))[name];
    assert.equal(source.length, 8);
    if (name === "SOLUTIONS_DATA") {
      assert.deepEqual(next.map(item => item.slug), source.map(item => item.slug));
      assert.deepEqual(next.filter(item => item.slug !== "deployments"), source.filter(item => item.slug !== "deployments"));
      const dcaas = next.find(item => item.slug === "deployments");
      assert.equal(dcaas.name, "DCaaS");
      assert.equal(dcaas.tagline, "Data Collection as a Service");
      assert.deepEqual(dcaas.stats, []);
      assert.deepEqual(dcaas.useCases, []);
      assert.ok(Object.values(dcaas.quote).every(value => value === ""));
    } else {
      assert.deepEqual(next, source);
    }
  });
}

test("all original named product/service catalogs are preserved", () => {
  const names = ["PRODUCTS", "SOFTWARE_SERVICES", "MESSAGING_CHANNELS", "CONTENT_CATEGORIES", "TECH_CHIPS", "ECOSYSTEM_NODES"];
  const source = data(path.join(original, "pages/ProductsServicesPage.tsx"), names);
  const next = data(path.join(migrated, "data/products-services.ts"));
  for (const name of names) assert.deepEqual(next[name], source[name], name);
});

test("enterprise quote pricing title, description, values and steps are unchanged", () => {
  const names = ["TITLE", "DESC", "VALUE", "STEPS"];
  const source = data(path.join(original, "pages/PricingPage.tsx"), names);
  const next = data(path.join(migrated, "data/pricing.ts"));
  for (const name of names) assert.deepEqual(next[name], source[name], name);
});

const decode = text => text.replace(/&(apos|quot|amp|lt|gt|nbsp);/g,
  (_, name) => ({ apos: "'", quot: '"', amp: "&", lt: "<", gt: ">", nbsp: " " })[name])
  .replace(/\s+/g, " ").trim();
const sourcePages = ["ProductsServicesPage", "SectorsPage", "SectorDetailPage", "solutions/SolutionPage", "PricingPage"];
const corpus = [...fs.readdirSync(path.join(migrated, "components/offering")).filter(n => /\.tsx?$/.test(n)).map(n => path.join(migrated, "components/offering", n)),
  ...fs.readdirSync(path.join(migrated, "data")).filter(n => /\.tsx?$/.test(n)).map(n => path.join(migrated, "data", n))].map(f => decode(read(f))).join(" ");
for (const name of sourcePages) {
  test(`${name}: all static JSX copy and inline-array strings survive extraction`, () => {
    const texts = new Set();
    function visit(node, inArray = false) {
      // The former client-only SEO selector table is not visible page copy.
      if (ts.isVariableDeclaration(node) && node.name.getText() === "META") return;
      if (ts.isJsxText(node) || (inArray && ts.isStringLiteral(node))) {
        const text = decode(node.text);
        if (text) texts.add(text);
      }
      ts.forEachChild(node, child => visit(child, inArray || ts.isArrayLiteralExpression(node)));
    }
    visit(tree(path.join(original, `pages/${name}.tsx`)));
    for (const text of texts) {
      if (name === "ProductsServicesPage" && text === "Coordinate Field Agents") {
        assert.ok(corpus.includes("Data Collection as a Service"), "Approved service rename must remain visible");
        continue;
      }
      assert.ok(corpus.includes(text), `Missing/changed copy: ${text}`);
    }
  });
}

function text(node) {
  if (ts.isJsxText(node)) return node.text;
  if (ts.isJsxExpression(node)) return node.expression && ts.isStringLiteral(node.expression) ? node.expression.text : "";
  if (ts.isJsxElement(node) || ts.isJsxFragment(node)) return node.children.map(text).join("");
  return "";
}
function attr(node, name) {
  const a = node.attributes.properties.find(p => ts.isJsxAttribute(p) && p.name.getText() === name);
  return a?.initializer && ts.isStringLiteral(a.initializer) ? a.initializer.text : "";
}

/** Expand actual section components at their call sites, including client explorers.
 * This checks authored section/heading order, not a simulation of browser state. */
function structure(file, name, seen = new Set()) {
  const key = file + ":" + name;
  if (seen.has(key)) return [];
  const ast = tree(file), functions = new Map(), imports = new Map();
  for (const statement of ast.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name) functions.set(statement.name.text, statement);
    if (ts.isImportDeclaration(statement) && statement.importClause?.namedBindings &&
        ts.isNamedImports(statement.importClause.namedBindings)) {
      const from = statement.moduleSpecifier.text;
      for (const el of statement.importClause.namedBindings.elements)
        imports.set(el.name.text, { from, name: el.propertyName?.text ?? el.name.text });
    }
  }
  const fn = functions.get(name);
  assert.ok(fn, `${file}: missing function ${name}`);
  const result = [], returns = fn.body.statements.filter(ts.isReturnStatement);
  const root = returns.at(-1)?.expression;
  assert.ok(root, `${name}: main return missing`);
  function walk(node) {
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      const opening = ts.isJsxElement(node) ? node.openingElement : node;
      const tag = opening.tagName.getText(ast);
      if (["Navbar", "Footer"].includes(tag)) return;
      const logical = tag.startsWith("motion.") ? tag.slice(7) : attr(opening, "as") || tag;
      if (logical === "section") result.push(`section:${attr(opening, "id")}:${attr(opening, "className")}`);
      if (/^h[12]$/.test(logical)) result.push(`${logical}:${decode(text(node))}`);
      const wrap = ["Motion", "FadeUp", "RevealUp", "Image", "Link", "Button", "ScrollButton"];
      if (!wrap.includes(tag) && /^[A-Z]/.test(tag)) {
        let target = functions.has(tag) ? { file, name: tag } : null;
        const imported = imports.get(tag);
        if (imported?.from.startsWith("@/components/offering/")) {
          target = { file: path.join(migrated, imported.from.replace("@/", "") + ".tsx"), name: imported.name };
        }
        if (target) {
          result.push(...structure(target.file, target.name, new Set([...seen, key])));
          return;
        }
      }
      if (ts.isJsxElement(node)) node.children.forEach(walk);
      return;
    }
    ts.forEachChild(node, walk);
  }
  walk(root);
  return result;
}
for (const name of sourcePages) {
  const component = path.basename(name);
  test(`${component}: exact section identity/order and h1/h2 order match source`, () => {
    const next = structure(path.join(migrated, `components/offering/${component}.tsx`), component);
    if (component === "SectorDetailPage") {
      // The only approved addition sits after the hero section + its h1.
      const feature = structure(path.join(migrated, "components/offering/SikaFieldsFeature.tsx"), "SikaFieldsFeature");
      assert.equal(feature.length, 2, "Exactly one new section and h2");
      assert.deepEqual(next.slice(2, 4), feature, "SikaFields must immediately follow the hero");
      next.splice(2, 2);
    }
    assert.deepEqual(
      next,
      structure(path.join(original, `pages/${name}.tsx`), component),
    );
  });
}

test("SikaFields is mounted exactly once, guarded exclusively by the Sustainability slug", () => {
  const ast = tree(path.join(migrated, "components/offering/SectorDetailPage.tsx"));
  const mounts = [];
  function visit(node) {
    if (ts.isJsxSelfClosingElement(node) && node.tagName.getText(ast) === "SikaFieldsFeature") mounts.push(node);
    ts.forEachChild(node, visit);
  }
  visit(ast);
  assert.equal(mounts.length, 1);
  const conditional = mounts[0].parent;
  assert.ok(ts.isBinaryExpression(conditional));
  assert.equal(conditional.operatorToken.kind, ts.SyntaxKind.AmpersandAmpersandToken);
  const guard = conditional.left;
  assert.ok(ts.isBinaryExpression(guard));
  assert.equal(guard.operatorToken.kind, ts.SyntaxKind.EqualsEqualsEqualsToken);
  assert.equal(guard.left.getText(ast), "sector.slug");
  assert.ok(ts.isStringLiteral(guard.right));
  assert.equal(guard.right.text, "sustainability");
});

test("SikaFields preserves the approved qualitative copy, caption, safe link and optimized library image", () => {
  const file = path.join(migrated, "components/offering/SikaFieldsFeature.tsx");
  const source = read(file);
  assert.deepEqual(structure(file, "SikaFieldsFeature").filter(s => s.startsWith("h2:")),
    ["h2:Transform farming into climate action."]);
  const normalized = decode(source);
  assert.ok(normalized.includes("Built on Esoko’s field experience, SikaFields helps smallholder farmers take part in carbon projects through farm mapping, field monitoring and digital tools—connecting climate action with farmer livelihoods."));
  assert.ok(normalized.includes("Agricultural detail from Esoko’s image library."));
  assert.doesNotMatch(source, /use client|17-year|2M\+|60%|registry-grade|certified/i);
  assert.match(source, /import Image from "next\/image"/);
  assert.match(source, /href=\{SIKAFIELDS_URL\}/);
  assert.match(source, /target="_blank" rel="noopener noreferrer"/);
  assert.match(source, /aria-label="Explore SikaFields \(opens in a new tab\)"/);
  assert.match(source, /alt="Cupped hands holding maize kernels\."/);
  assert.match(source, /sizes="[^"]+"/);
  assert.match(source, /loading="lazy"/);
  assert.doesNotMatch(source, /\bpriority\b/);
  assert.match(source, /motion-reduce:transition-none/);
  assert.equal(data(path.join(migrated, "lib/site-config.ts")).SIKAFIELDS_URL, "https://www.sikafields.net/");
  const image = path.resolve("artifacts/esoko-next/public/site-assets/company-gallery/hands-holding-maize-kernels.webp");
  assert.ok(fs.statSync(image).size < 150_000);
  assert.equal(fs.readFileSync(image).toString("ascii", 8, 12), "WEBP");
});

test("delivery Careers uses external application links while retaining the legacy form only for internal jobs", () => {
  const view = read(path.join(migrated, "components/careers/CareersViews.tsx"));
  assert.match(view, /import ApplicationForm/);
  assert.match(view, /<ApplicationForm/);
  assert.match(view, /applicationHref\(job.id\)/);
  assert.match(view, /job\.applicationMode === "external"/);
  assert.match(view, /external \? job\.applicationUrl/);
  assert.match(view, /\{!external && <section id="apply"/);
  assert.ok(fs.existsSync(path.join(migrated, "components/careers/ApplicationForm.tsx")));
});

test("the documented inventory covers all 22 existing registered route patterns", () => {
  const doc = read(path.resolve("replit.md")), routes = [];
  function visit(node) {
    if (ts.isJsxSelfClosingElement(node) && node.tagName.getText() === "Route") {
      const route = attr(node, "path");
      if (route) routes.push(route);
    }
    ts.forEachChild(node, visit);
  }
  visit(tree(path.join(original, "App.tsx")));
  assert.equal(routes.length, 22);
  for (const route of routes) assert.ok(doc.includes(`\`${route}\``), `Undocumented existing route: ${route}`);
  assert.ok(doc.includes("Any unmatched path"));
});
