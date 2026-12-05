/**
 * Writes side-by-side English / translation review files per page.
 *
 *   translations/review/fr/<page>.md      French draft, needs review by a fluent reviewer
 *   translations/review/<tw|ee|ha>/<page>.md  awaiting translation by Esoko staff
 *
 * Usage (from artifacts/esoko-next): node scripts/i18n/extract.mjs && node scripts/i18n/review-files.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const extracted = JSON.parse(fs.readFileSync(path.join(ROOT, "translations", "extracted.json"), "utf8"));
const OUT = path.join(ROOT, "translations", "review");

const LANGUAGES = [
  { code: "fr", name: "French", status: "DRAFT, NEEDS REVIEW. Machine-translated first draft; not shown on the published site until a fluent reviewer approves it.", pages: [extracted.siteWide, ...Object.values(extracted.pages)] },
  ...[["tw", "Twi"], ["ee", "Ewe"], ["ha", "Hausa"]].map(([code, name]) => ({
    code, name,
    status: "AWAITING TRANSLATION BY ESOKO STAFF. Do not use machine translation for this language.",
    pages: ["home", "products-services", "sectors"].map(id => extracted.pages[id]),
  })),
];

const cell = text => String(text ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");

fs.rmSync(OUT, { recursive: true, force: true });
for (const lang of LANGUAGES) {
  const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "i18n", "messages", `${lang.code}.json`), "utf8"));
  const dir = path.join(OUT, lang.code);
  fs.mkdirSync(dir, { recursive: true });
  const index = [];
  for (const page of lang.pages) {
    const rows = page.strings.map((english, i) => {
      const value = catalog[english];
      const translation = value === undefined ? "" : value === "" ? "(same as English)" : value;
      return `| ${i + 1} | ${cell(english)} | ${cell(translation)} | |`;
    });
    const translated = page.strings.filter(s => catalog[s]).length;
    const previewUrl = lang.code === "fr" ? `/esoko-next/fr${page.url}` : `(not routed until translated) /esoko-next/${lang.code}${page.url}`;
    const body = [
      `# ${lang.name} review: ${page.title}`,
      "",
      `**Status:** ${lang.status}`,
      "",
      `- English page: \`/esoko-next${page.url}\``,
      `- ${lang.name} page: \`${previewUrl}\``,
      `- Strings: ${page.strings.length} (${translated} with a ${lang.name} text)`,
      "",
      "How to review: read each row in context on the page. Write corrections in the last column, or edit the",
      `${lang.name} text directly in \`src/i18n/messages/${lang.code}.json\` (the English text is the key; leave it unchanged).`,
      "\"(same as English)\" means the text is kept as written, usually a name. Text shared with other pages appears in each page's file.",
      "",
      `| # | English | ${lang.name} | Reviewer notes |`,
      "| --- | --- | --- | --- |",
      ...rows,
      "",
    ].join("\n");
    fs.writeFileSync(path.join(dir, `${page.id}.md`), body);
    index.push(`- [${page.title}](${page.id}.md): ${page.strings.length} strings`);
  }
  fs.writeFileSync(path.join(dir, "README.md"), [
    `# ${lang.name} review files`, "", `**Status:** ${lang.status}`, "", ...index, "",
  ].join("\n"));
  console.log(`${lang.code}: ${lang.pages.length} files`);
}
