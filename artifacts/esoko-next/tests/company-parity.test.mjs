import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import vm from "node:vm";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const ts = require("typescript");
const original = new URL("../../esoko-website/src/pages/company/", import.meta.url);
const migrated = new URL("../src/components/company/", import.meta.url);

async function data(url, imports = {}) {
  let source = await fs.readFile(url, "utf8");
  source = source.replaceAll("import.meta.env.BASE_URL", '"/"');
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  const icons = new Proxy({}, { get: (_target, key) => String(key) });
  vm.runInNewContext(code, {
    exports,
    require: name => {
      if (Object.hasOwn(imports, name)) return imports[name];
      assert.equal(name, "lucide-react", "Data parity must not import runtime services.");
      return icons;
    },
  }, { timeout: 1000 });
  return JSON.parse(JSON.stringify(exports).replaceAll("/esoko-next/site-assets/", "/"));
}

test("Company data preserves all source facts, names, roles, biographies, links and ordering", async () => {
  const next = await data(new URL("CompanyData.ts", migrated));
  assert.equal(next.ASSET_BASE, "/esoko-next/site-assets");
  delete next.ASSET_BASE; // Infrastructure constant is not source editorial content.
  const source = await data(new URL("CompanyData.ts", original));
  // Approved service rename only: keep its destination and all other content.
  for (const value of Object.values(source)) {
    if (!Array.isArray(value)) continue;
    for (const item of value) {
      if (item?.title === "DEPLOYMENTS" && item?.link === "/solutions/deployments") {
        item.title = "DCaaS";
        item.desc = "Data Collection as a Service";
      }
    }
  }
  // Approved leadership update: "Mr." removed from names, new COO portrait,
  // Evelyn Wullar added as Product Manager, and the supplied accolades list.
  for (const member of source.TEAM) {
    member.name = member.name.replace(/^Mr\. /, "");
    if (member.initials === "SM") {
      member.portrait = "/leadership/solomon-tematey-mensah-portrait.webp";
      member.portraitPosition = "center 10%";
      member.linkedinUrl = "https://www.linkedin.com/in/solomon-mensah-95072896/";
    }
  }
  assert.ok(next.TEAM.every(member => !/^Mr\.?\s/.test(member.name)));
  const added = next.TEAM.at(-1);
  assert.deepEqual(
    { name: added.name, role: added.role, linkedinUrl: added.linkedinUrl },
    { name: "Evelyn Wullar", role: "Product Manager", linkedinUrl: "https://www.linkedin.com/in/evelyn-wullar" },
  );
  source.TEAM.push(added);
  assert.equal(next.ACCOLADES.length, 13);
  assert.deepEqual(next.ACCOLADES.map(a => a.year), [2024, 2023, 2023, 2023, 2021, 2018, 2018, 2018, 2016, 2016, 2015, 2011, 2009]);
  source.ACCOLADES = next.ACCOLADES;
  assert.deepEqual(
    next.VALUES.map(v => ({ title: v.title, phrase: v.phrase })),
    [
      { title: "Teamwork", phrase: "Team Esoko First" },
      { title: "Integrity", phrase: "Do the Right Thing" },
      { title: "Proactiveness", phrase: "Think Ahead" },
      { title: "Innovation", phrase: "Find Opportunity in Every Challenge" },
      { title: "Customer Experience", phrase: "Give Everyone a Remarkable Experience" },
    ],
  );
  source.VALUES = next.VALUES;
  assert.deepEqual(next, source);
});

function jsxText(source) {
  const tree = ts.createSourceFile("content.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const content = [];
  function visit(node) {
    if (ts.isJsxText(node)) {
      const text = node.text.replace(/&(apos|quot|amp|gt|lt|nbsp);/g,
        (_all, name) => ({ apos: "'", quot: '"', amp: "&", gt: ">", lt: "<", nbsp: " " })[name])
        .replace(/\s+/g, " ").trim();
      if (text) content.push(text);
    }
    if (ts.isJsxExpression(node) && node.expression && ts.isStringLiteral(node.expression)) {
      content.push(node.expression.text.replace(/\s+/g, " ").trim());
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);
  return content;
}

test("Company's visible static JSX wording survives server/client extraction unchanged", async () => {
  const targets = (await fs.readdir(migrated)).filter(name => /\.tsx$/.test(name));
  const all = [
    ...await Promise.all(targets.map(name => fs.readFile(new URL(name, migrated), "utf8"))),
    await fs.readFile(new URL("../src/app/[locale]/company/page.tsx", import.meta.url), "utf8"),
  ].flatMap(jsxText);
  // The separately approved gallery redesign and the approved mission copy
  // update are covered by explicit checks. Other sections retain strict parity.
  const removedIllustrativeHeroLabels = new Set([
    "Accra, Ghana", "Field conditions", "Illustrative service view", "Price Alert",
    "Advisory prepared", "Delivery channel selected", "Field operations",
    "Illustrative mapping view", "Programme insights",
  ]);
  const replacedMissionCopy = new Set([
    "Our Mission",
    "Empowering Farmers.",
    "Restoring Earth.",
    "Connecting last-mile communities with services through digital innovations — empowering farmers, governments, and enterprises across Africa.",
    "Our Values",
    "The principles that define how we work, build, and partner.",
  ]);
  for (const name of ["CompanyPage.tsx", "CompanySections.tsx", "TeamSection.tsx", "StoryVideoSection.tsx"]) {
    const texts = jsxText(await fs.readFile(new URL(name, original), "utf8"))
      .filter(text => !(name === "CompanyPage.tsx" && removedIllustrativeHeroLabels.has(text)))
      .filter(text => !replacedMissionCopy.has(text));
    for (const text of texts) assert.ok(all.includes(text), `${name}: missing/changed text "${text}"`);
  }
  assert.ok(all.includes("Driving economic empowerment for rural Africa."));
  assert.ok(all.includes("Our mission is to drive economic empowerment for Africa’s rural folks through digital and financial inclusion."));
  assert.ok(all.includes("Our Vision"));
  assert.ok(all.includes("To be the LEAD Driver of Digital Empowerment among the rural African population"));
  assert.ok(all.includes("Core Values"));
  assert.ok(all.includes("What Guides How We Work"));
});

test("Company hero has no illustrative dashboard overlays or perpetual widget animation", async () => {
  const hero = await fs.readFile(new URL("CompanyHero.tsx", migrated), "utf8");
  assert.doesNotMatch(hero, /Accra, Ghana|Price Alert|Programme insights|Illustrative mapping view/);
  assert.doesNotMatch(hero, /repeat:\s*Infinity|backdrop-blur/);
});

test("real-world impact section uses the supplied, optimized field photograph", async () => {
  const sections = await fs.readFile(new URL("CompanySections.tsx", migrated), "utf8");
  assert.match(sections, /company-real-world-impact\.webp/);
  const image = await fs.stat(new URL("../public/site-assets/company-real-world-impact.webp", import.meta.url));
  assert.ok(image.size < 250 * 1024, "The hero photograph should stay below 250 KB.");
});

test("Company section composition and section ordering match the approved layout", async () => {
  const source = await fs.readFile(new URL("CompanyPage.tsx", original), "utf8");
  const next = await fs.readFile(new URL("CompanyPage.tsx", migrated), "utf8");
  const names = [
    "TrustSection", "StoryVideoSection", "MissionSection", "VisionSection", "ValuesSection",
    "OverviewSection", "JourneySection", "ImpactSection", "PresenceSection", "TeamSection",
    "GallerySection", "MarketOpportunitySection", "WhyEsokoSection", "ProductEcosystemSection",
    "FinalStorySection",
  ];
  const composition = text => [...text.matchAll(/<([A-Z]\w+)\b/g)].map(m => m[1]).filter(n => names.includes(n));
  const expected = composition(source).filter(n => n !== "ValuesSection");
  expected.splice(expected.indexOf("MissionSection") + 1, 0, "VisionSection", "ValuesSection");
  assert.deepEqual(composition(next), expected);
});

test("optimized Company images reserve priority for one above-fold hero, not portraits", async () => {
  let priorities = 0;
  for (const name of ["CompanyPage.tsx", "CompanySections.tsx", "LeadershipPortrait.tsx", "gallery/GalleryPhoto.tsx", "gallery/GalleryLightbox.tsx"]) {
    const source = await fs.readFile(new URL(name, migrated), "utf8");
    assert.match(source, /from ['"]next\/image['"]/);
    const tree = ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const visit = node => {
      if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && node.tagName.getText(tree) === "Image") {
        const attrs = node.attributes.properties.filter(ts.isJsxAttribute);
        assert.ok(attrs.some(a => a.name.getText(tree) === "sizes"), `${name}: responsive sizes required`);
        if (attrs.some(a => ["priority", "preload"].includes(a.name.getText(tree)))) {
          assert.equal(name, "CompanyPage.tsx");
          priorities++;
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(tree);
  }
  assert.equal(priorities, 1);
});

test("approved gallery retains all six existing images and adds exactly the six confirmed no-face WebPs", async () => {
  const { COMPANY_GALLERY_IMAGES: images } = await data(new URL("gallery/gallery-data.ts", migrated), {
    "../CompanyData": { ASSET_BASE: "/esoko-next/site-assets" },
  });
  const { GALLERY_IMAGES: existing } = await data(new URL("CompanyData.ts", original));
  assert.equal(images.length, 12);
  assert.equal(new Set(images.map(image => image.id)).size, 12);
  assert.equal(new Set(images.map(image => image.src)).size, 12);
  assert.deepEqual(images.filter(image => image.existing).map(image => image.src).sort(),
    existing.map(image => image.src).sort(), "No previously approved gallery image may disappear.");
  assert.deepEqual(images.filter(image => !image.existing).map(image => image.src.split("/").at(-1)).sort(), [
    "agricultural-input-bottles-on-shelves.webp",
    "agricultural-products-and-input-shop-shelves.webp",
    "feature-phone-weather-alert-example.webp",
    "hands-holding-maize-kernels.webp",
    "sprayers-and-inputs-in-farm-shop.webp",
    "tablet-in-agricultural-input-shop.webp",
  ].sort());
  assert.deepEqual(images.map(image => image.id), [
    "market", "tablet", "maize", "team", "field", "meeting",
    "registration", "helpline", "bottles", "sprayers", "products", "phone",
  ], "Preserve the approved photographic arrangement.");
  for (const image of images) {
    assert.ok(image.alt.trim() && image.caption.trim());
    assert.ok(["Field work", "Technology", "Agriculture", "Team & communities"].includes(image.category));
    await fs.access(new URL(`../public/site-assets${image.src}`, import.meta.url));
  }
  assert.match(images.find(image => image.id === "registration").caption, /promotional graphic/);
  assert.match(images.find(image => image.id === "phone").alt, /Product graphic/);
});

test("approved gallery preserves its heading, introduction, anchor, and accessible browsing controls", async () => {
  const source = await fs.readFile(new URL("gallery/CompanyGallery.tsx", migrated), "utf8");
  const texts = jsxText(source);
  assert.ok(texts.includes("Esoko in the field"));
  assert.ok(texts.includes("People. Places. Technology. Impact."));
  assert.ok(texts.includes("A closer look at the field teams, farming communities, and technology that make Esoko’s work tangible."));
  assert.match(source, /id="gallery"/);
  assert.match(source, /const INITIAL_COUNT = 6/);
  assert.match(source, /aria-pressed=\{category === item\}/);
  assert.match(source, /View all/);
  assert.match(source, /<GalleryLightbox/);
  assert.doesNotMatch(source, /__mockup|suppressHydrationWarning/);
});

test("Company editorial sections use only approved agricultural photographs with responsive neutral descriptions", async () => {
  const page = await fs.readFile(new URL("CompanyPage.tsx", migrated), "utf8");
  const sections = await fs.readFile(new URL("CompanySections.tsx", migrated), "utf8");
  const approvedTreatments = [
    [page, "hands-holding-maize-kernels.webp", "Cupped hands holding pale maize kernels."],
    [sections, "tablet-in-agricultural-input-shop.webp", "Over-the-shoulder view of a tablet in an agricultural input shop."],
    [sections, "feature-phone-weather-alert-example.webp", "Feature phone displaying an Esoko weather-alert SMS."],
    [sections, "agricultural-products-and-input-shop-shelves.webp", "Agricultural inputs arranged on shop shelving."],
  ];

  for (const [source, filename, alt] of approvedTreatments) {
    assert.ok(source.includes(filename), `Company treatment should use approved image ${filename}`);
    assert.ok(source.includes(`alt="${alt}"`), `${filename}: neutral, descriptive alt text required`);
    assert.ok(source.includes("sizes="), `${filename}: responsive image sizes required`);
    await fs.access(new URL(`../public/site-assets/company-gallery/${filename}`, import.meta.url));
  }
  assert.doesNotMatch(page, /company-gallery\/[^'"]+\.(?:png|jpe?g)/i, "Only approved no-face WebPs are added to editorial treatments.");
  assert.doesNotMatch(sections, /company-gallery\/[^'"]+\.(?:png|jpe?g)/i, "Only approved no-face WebPs are added to editorial treatments.");
});
