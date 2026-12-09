import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { AI_HUB_TITLE, AI_HUB_DESCRIPTION, AI_SOLUTIONS, AUDIENCES, ECLOUD_URL, FAQS, PRINCIPLES } from '../src/components/offering/ai-hub/ai-hub-content.ts';
import { siteHref } from '../src/lib/site-links.ts';

const root = 'artifacts/esoko-next/';
const base = root + 'src/components/offering/ai-hub/';
const read = file => fs.readFileSync(root + file, 'utf8');
const page = fs.readFileSync(base + 'AiHubPage.tsx', 'utf8');
const css = fs.readFileSync(base + 'ai-hub.css', 'utf8');
const route = read('src/app/[locale]/solutions/ai-hub/page.tsx');

test('every concept has a unique identity and an honest Exploring status', () => {
  assert.equal(AI_SOLUTIONS.length, 12);
  assert.equal(new Set(AI_SOLUTIONS.map(s => s.id)).size, AI_SOLUTIONS.length);
  const audiences = new Set(AUDIENCES.map(a => a.id));
  for (const solution of AI_SOLUTIONS) {
    assert.match(solution.id, /^[a-z][a-z-]+$/);
    assert.equal(solution.status, 'Exploring');
    assert.ok(solution.name && solution.description);
    assert.ok(solution.audiences.length);
    assert.ok(solution.audiences.every(audience => audiences.has(audience)));
    assert.ok(solution.safeguards.length >= 2);
    for (const field of ['field', 'assist', 'person']) assert.ok(solution.relay[field]?.trim());
  }
});

test('audience grouping renders each concept exactly once without omissions', () => {
  const rendered = AUDIENCES.flatMap(a => AI_SOLUTIONS.filter(s => s.audiences[0] === a.id));
  assert.deepEqual(rendered.map(s => s.id).sort(), AI_SOLUTIONS.map(s => s.id).sort());
  assert.match(page, /AI_SOLUTIONS\.filter\(s => s\.audiences\[0\] === audience\.id\)/);
  assert.match(page, /Status: \{s\.status\}/);
  assert.match(page, /s\.relay\.person/);
  assert.match(page, /s\.safeguards\.map/);
});

test('sensitive concepts keep human review and consent explicit', () => {
  const credit = AI_SOLUTIONS.find(s => s.id === 'credit-insights');
  assert.equal(credit.careful, true);
  assert.match(credit.relay.person, /officer/i);
  assert.match(credit.safeguards.join(' '), /consent/i);
  assert.match(credit.safeguards.join(' '), /No automated lending/);
  const quality = AI_SOLUTIONS.find(s => s.id === 'dcaas-quality');
  assert.match(quality.safeguards.join(' '), /never reject data automatically/);
  const crop = AI_SOLUTIONS.find(s => s.id === 'crop-photo-check');
  assert.match(crop.safeguards.join(' '), /Never presented as a diagnosis/);
  assert.ok(PRINCIPLES.some(([title]) => /consent/i.test(title)));
});

test('availability, device limitations and privacy principles are explained without certification claims', () => {
  assert.ok(FAQS.some(([q, a]) => /available to buy/.test(q) && /not been confirmed/.test(a)));
  assert.ok(FAQS.some(([q, a]) => /basic phone/.test(q) && /compatible device/.test(a)));
  assert.ok(FAQS.some(([q, a]) => /data be protected/.test(q) && /not certified guarantees/.test(a)));
  assert.match(page, /not confirmed live products/);
  assert.match(page, /not a certification or a guarantee/);
  const text = JSON.stringify({ AI_SOLUTIONS, PRINCIPLES, FAQS });
  assert.doesNotMatch(text, /Act 843 compliant|fully compliant|guaranteed accuracy|only Esoko|\b\d+[+%]\b/i);
});

test('eCloud is a safe external sign-in reference, not a claimed AI integration', () => {
  assert.equal(ECLOUD_URL, 'https://ecloud.esoko.com/');
  assert.match(page, /href=\{ECLOUD_URL\} target="_blank" rel="noopener noreferrer"/);
  assert.match(page, /aria-label="Open eCloud sign-in \(opens in a new tab\)"/);
  assert.match(page, /have not verified any AI capability/);
  assert.doesNotMatch(page, /none of the ideas above are part of it/);
});

test('the new service route has metadata and preserves the shared preview noindex policy', () => {
  assert.match(AI_HUB_TITLE, /AI Hub/);
  assert.ok(AI_HUB_DESCRIPTION.length > 100);
  assert.match(route, /pageMetadata\(AI_HUB_TITLE, AI_HUB_DESCRIPTION, '\/solutions\/ai-hub'\)/);
  assert.match(route, /return <AiHubPage \/>/);
  assert.match(read('src/lib/page-metadata.ts'), /robots: \{ index: false, follow: false \}/);
  assert.match(read('src/lib/page-metadata.ts'), /openGraph:/);
  assert.match(read('src/lib/page-metadata.ts'), /twitter:/);
  assert.equal(siteHref('/solutions/ai-hub'), '/esoko-next/solutions/ai-hub/');
  assert.equal(siteHref(siteHref('/solutions/ai-hub')), '/esoko-next/solutions/ai-hub/');
});

test('desktop/mobile Services and footer place AI Hub directly after DCaaS', () => {
  const navbar = read('src/components/site/Navbar.tsx');
  const footer = read('src/components/site/Footer.tsx');
  assert.match(navbar, /label: 'DCaaS'[^\n]+\n\s*\{ label: 'Esoko AI Hub',[^\n]+href: '\/solutions\/ai-hub'/);
  assert.match(footer, /label: 'Data collection \(DCaaS\)'[^\n]+\n\s*\{ label: 'Esoko AI Hub', href: '\/solutions\/ai-hub'/);
  assert.equal((navbar.match(/label: 'Esoko AI Hub'/g) || []).length, 1);
});

test('page is server-rendered with native FAQs and no duplicate global chrome', () => {
  assert.equal((page.match(/<h1\b/g) || []).length, 1);
  assert.match(page, /FAQS\.map\(\(\[q, a\]\) => <details/);
  assert.match(page, /<summary>/);
  assert.doesNotMatch(page, /['"]use client['"]|<header|<footer|<form\b|<script\b|<iframe\b/);
  assert.doesNotMatch(page, /useEffect|useState|fetch\(|Date\.now|Math\.random|localStorage|suppressHydrationWarning/);
});

test('calls to action use existing internal routes, not fake demos or new submissions', () => {
  const hrefs = [...page.matchAll(/<Link[^>]+href="([^"]+)"/g)].map(match => match[1]);
  assert.ok(hrefs.includes('/#contact'));
  assert.ok(hrefs.includes('/demo/'));
  assert.ok(hrefs.includes('/solutions/deployments/'));
  assert.ok(hrefs.includes('/resources/blog'));
  for (const href of hrefs) {
    assert.ok(href.startsWith('#') || href.startsWith('/'));
    assert.doesNotMatch(href, /esoko-next/);
  }
  assert.match(page, /id="ideas"/);
  assert.match(page, /Book a demo of existing services/);
});

test('visual assets are optimized and distinguish proposals from live products', () => {
  const assets = [...page.matchAll(/asset\('([^']+)'\)/g)].map(match => match[1]);
  assert.equal(assets.length, 5);
  for (const asset of assets) {
    assert.equal(path.extname(asset), '.webp');
    assert.ok(fs.statSync(root + 'public/site-assets/' + asset).size < 150_000);
  }
  assert.equal((page.match(/\bpriority\b/g) || []).length, 1);
  assert.equal((page.match(/\bsizes=/g) || []).length, assets.length);
  assert.ok(assets.includes('ai-hub/esoko-ai-hub-field-banner.webp'));
  assert.doesNotMatch(page, /feature-phone-weather-alert-example\.webp|The channel we design for: a basic phone/);
  assert.match(page, /proposed use cases are not confirmed live products/i);
  assert.match(page, /Library photograph\. It does not show an AI tool/);
  assert.equal((page.match(/Illustrative (image|concept), AI-generated/g) || []).length, 3);
  assert.doesNotMatch(page, /68%|100 hrs|32 hrs/);
});

test('the agronomic advisor is an explicit Esoko concept with agronomist escalation', () => {
  const advisor = AI_SOLUTIONS.find(s => s.id === 'agronomic-advisor');
  assert.ok(advisor);
  assert.equal(advisor.status, 'Exploring');
  assert.deepEqual(advisor.audiences, ['farmers']);
  assert.match(advisor.relay.person, /agronomist/i);
  assert.match(advisor.safeguards.join(' '), /Pesticide/);
  assert.ok(FAQS.some(([q, a]) => /replace extension officers/.test(q) && /^No\./.test(a)));
  assert.match(page, /href="#agronomic-advisor"/);
});

test('responsive styles use existing tokens and preserve focus, touch and reduced-motion support', () => {
  assert.match(css, /:focus-visible/);
  assert.match(css, /min-height: 48px/);
  assert.match(css, /min-height: 44px/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /min-width: 768px/);
  assert.match(css, /min-width: 1024px/);
  assert.match(css, /hsl\(var\(--primary-foreground\)\)/);
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|rgba?\(|linear-gradient|@import|animation:/i);
});
