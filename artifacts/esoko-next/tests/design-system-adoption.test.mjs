import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';
import { extractAll } from '../scripts/i18n/extract.mjs';
const read = relative => readFile(new URL(relative, import.meta.url), 'utf8');

test('Next consumes source-scoped generated tokens without importing global preflight', async () => {
  const css = await read('../src/app/[locale]/globals.css');
  const scoped = await read('../../esoko-design-system/src/next.css');
  assert.match(css, /@import "@workspace\/esoko-design-system\/next.css"/);
  assert.doesNotMatch(css, /esoko-design-system\/styles.css|--brand:\s*\d|--app-font-heading:\s*['"]/);
  assert.doesNotMatch(scoped, /@import|@apply|\nbody\s*\{|\* \{/);
  assert.match(scoped, /\.esoko-home, \.site-chrome/);
  assert.match(scoped, /@source "\.\/components"/);
  assert.match(scoped, /--brand: var\(--esoko-ds-brand\)/);
  // Root and editorial palettes are intentionally not normalized.
  assert.match(css, /--background: 150 20% 97%/);
  for (const route of ['careers', 'resources']) {
    const css = await read(`../src/app/[locale]/${route}/${route}.css`);
    assert.match(css, /#f7f6f0/);
  }
});

test('all eight shared families are consumed directly; superseded implementations are gone', async () => {
  const sourceRoot = new URL('../src/', import.meta.url);
  const files = await readdir(sourceRoot, { recursive: true });
  const source = (await Promise.all(files.filter(f => f.endsWith('.tsx') || f.endsWith('.ts')).map(f => readFile(new URL(f, sourceRoot), 'utf8')))).join('\n');
  for (const family of ['button', 'motion', 'reveal', 'company-actions', 'form-fields', 'scroll-button', 'hero-dots', 'social-brand-icon']) {
    assert.ok(source.includes(`@workspace/esoko-design-system/components/ui/${family}`), family);
  }
  assert.doesNotMatch(source, /from ['"](?:\.\/(?:fields|Motion|Reveal|CompanyButtons|ScrollButton|HeroDots|button-styles|SocialBrandIcon)|@\/components\/home\/ui\/button|@\/hooks\/use-reduced-motion)['"]/);
  for (const path of ['components/home/ui/button.tsx', 'components/forms/fields.tsx', 'components/company/Reveal.tsx', 'components/offering/Motion.tsx', 'hooks/use-reduced-motion.ts']) {
    await assert.rejects(access(new URL(path, sourceRoot)), { code: 'ENOENT' });
  }
  const manifest = JSON.parse(await read('../package.json'));
  assert.equal(manifest.dependencies['@workspace/esoko-design-system'], 'workspace:*');
});

test('navigation and component translations use application-owned providers', async () => {
  const layout = await read('../src/app/[locale]/layout.tsx');
  const bridge = await read('../src/components/site/DesignSystemProvider.tsx');
  assert.match(layout, /<I18nProvider[\s\S]*<DesignSystemProvider>/);
  assert.match(bridge, /<DemoHandoffProvider onOpen=\{openBookDemoHandoff\}/);
  assert.match(bridge, /translateText\(i18n\?\.catalog \?\? null, text\)/);
  const extraction = extractAll();
  const all = [...extraction.siteWide.strings, ...extraction.pages.demo.strings];
  for (const text of ['(required)', 'Reference number', 'Your entries have been kept.', 'This form needs JavaScript to send. Please enable JavaScript, or email info@esoko.com.']) {
    assert.ok(all.includes(text), `Translation extractor lost ${text}`);
  }
});

test('shared reduced-motion targets survive the false SSR preference snapshot', async () => {
  const source = await read('../../esoko-design-system/src/components/ui/motion.tsx');
  assert.match(source, /initial: false as const, animate: animate \?\? whileInView, whileInView, viewport, transition: \{ duration: 0 \}/);
  assert.doesNotMatch(source, /reduced && respectReduced \? \{\}/);
});
