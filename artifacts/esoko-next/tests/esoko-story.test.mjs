import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL(path, import.meta.url), "utf8");
const sectionPath = "../src/components/home/sections/WhoIsEsokoSection.tsx";
const playerPath = "../src/components/home/sections/StoryVideos.tsx";

test("the introduction keeps approved exact copy and the centrally routed Company link on the server", async () => {
  const source = await read(sectionPath);
  assert.match(source, /Esoko's Evolution into Comprehensive Rural Management Solutions/);
  assert.match(source, /Since <span>2008<\/span>/);
  const expectedParagraphs = [
    "Esoko, established in 2008 as a social enterprise, embarked on a transformative journey within agritech. Initially driven by the vision of leveraging information and communication technologies (ICT) to revolutionize agricultural markets in Africa, the company recognized the pivotal role of mobile phones as accessible communication tools in rural communities. The primary objective was to utilize ICT to reshape the dynamics of agricultural markets on the continent.",
    "From its inception, Esoko was founded on the fundamental belief that enhanced access to information is instrumental in fortifying markets. This conviction stems from the understanding that robust markets, in turn, have a positive impact on livelihoods. Over time, Esoko has evolved and diversified its offerings, expanding beyond its agritech roots. The introduction of the in-house solution known as the Insyt app marked a significant milestone in the company's evolution. This solution, designed for data collection, further strengthened Esoko's commitment to facilitating informed decision-making and fostering efficient market interactions.",
    "Today, Esoko continues to be at the forefront of leveraging technology to empower stakeholders in the agricultural value chain. The company's journey, rooted in agritech and propelled by the transformative potential of ICT, underscores its dedication to catalyzing positive change in African agricultural markets.",
  ];
  assert.deepEqual([...source.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(m => m[1].replace(/\s+/g, " ").trim()), expectedParagraphs);
  assert.match(source, /<SiteLink className="esoko-story-about-link" href="\/company\/">/);
  assert.match(source, /Learn more about Esoko/);
  assert.doesNotMatch(source, /["']use client["']/);
});

test("the evolution photos use optimized next/image, responsive sizes and descriptive alternatives", async () => {
  const source = await read(sectionPath);
  assert.match(source, /import Image from "next\/image"/);
  assert.equal((source.match(/<Image\b/g) ?? []).length, 2);
  for (const name of ["evolution-ribbon-cutting", "evolution-esoko-group"]) {
    assert.ok(source.includes(`\${NEXT_BASE_PATH}/site-assets/home/${name}.webp`));
  }
  assert.equal((source.match(/sizes="/g) ?? []).length, 2);
  assert.match(source, /alt="People gathered around a ribbon/);
  assert.match(source, /alt="A group posing on the steps/);
  assert.match(source, /Connecting in person\./);
  assert.match(source, /The people behind the work\./);
  assert.doesNotMatch(source, /priority|\.HEIC|\/__mockup\/|<img\b/);
  const css = await read("../src/components/home/sections/esoko-evolution.css");
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|@import|animation:/gi);
  assert.match(css, /max-width: 767px/);
  assert.match(css, /\.evolution-photographs img[^}]*height: auto/);
  const refresh = await read("../src/app/[locale]/home-refresh.css");
  assert.match(refresh, /esoko-story-introduction:not\(\.evolution-story\) \.esoko-story-layout/);
  assert.match(refresh, /esoko-story-introduction:not\(\.evolution-story\) \.esoko-story-copy p/);
});

test("the approved introduction occurs once, directly after trust and immediately before impact", async () => {
  const home = await read("../src/app/[locale]/page.tsx");
  const opening = await read("../src/components/home/QuietSignalOpening.tsx");
  assert.equal((home.match(/<WhoIsEsokoSection\s*\/>/g) ?? []).length, 1);
  assert.match(home, /<TrustSection \/>\s*<WhoIsEsokoSection \/>/);
  assert.match(opening, /\{afterHero\}\s*<\/div>/);
  assert.match(home, /\} \/>\s*<ImpactSection \/>\s*<WeatherPreviewSection \/>\s*<PlatformDemoSection \/>/);
  assert.doesNotMatch(opening, /qsr-about|qsr-services/);
});

test("video previews use optimized lazy thumbnails and exactly the three supplied IDs without tracking parameters", async () => {
  const source = await read(playerPath);
  const config = await read("../next.config.ts");
  for (const id of ["5TRjt4fyrU0", "NIzzcknUmRY", "QJwhX5rIFmg"]) {
    assert.match(source, new RegExp(`id: "${id}"`));
    assert.ok(config.includes(`"${id}"`));
  }
  assert.equal((source.match(/\{ id:/g) ?? []).length, 3);
  assert.match(source, /import Image from "next\/image"/);
  assert.match(source, /<Image[\s\S]*?alt=""[\s\S]*?fill[\s\S]*?sizes=/);
  assert.match(config, /hostname: "i\.ytimg\.com"/);
  assert.match(config, /pathname: `\/vi\/\$\{id\}\/hqdefault\.jpg`/);
  assert.doesNotMatch(source, /si=|priority|<script|youtube\.com\/iframe_api/);
});

test("only user activation creates a privacy-enhanced player, with stop, focus restoration and fallback", async () => {
  const source = await read(playerPath);
  assert.match(source, /useState<string \| null>\(null\)/);
  assert.match(source, /playing \? \([\s\S]*?<iframe/);
  assert.match(source, /https:\/\/www\.youtube-nocookie\.com\/embed\/\$\{video\.id\}\?autoplay=1/);
  assert.match(source, /aria-label=\{`Play video: \$\{video\.title\}`\}/);
  assert.match(source, /setActiveId\(video\.id\)/);
  assert.match(source, /setActiveId\(null\)/);
  assert.match(source, /triggers\.current\[previous\]\?\.focus\(\)/);
  assert.match(source, /event\.key === "Escape"/);
  assert.match(source, /target="_blank"\s*rel="noopener noreferrer"/);
  assert.match(source, /Player not loading\? Watch on YouTube/);
  assert.match(source, /onError=/);
});
