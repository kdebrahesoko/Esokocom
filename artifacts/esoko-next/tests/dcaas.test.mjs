import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DCAAS_PROJECTS } from '../src/components/offering/dcaas/dcaas-projects.ts';
import { EMPTY_FILTERS, filterProjects, uniqueOptions } from '../src/components/offering/dcaas/project-filters.ts';
import { DELIVERY_MODELS, FIELD_SEQUENCE, SERVICES, APPROVED_CLIENT_MARKS } from '../src/components/offering/dcaas/dcaas-content.ts';
import { siteHref } from '../src/lib/site-links.ts';

const root = 'artifacts/esoko-next/';
const base = root + 'src/components/offering/dcaas/';
const read = file => fs.readFileSync(file, 'utf8');
const page = read(base + 'DcaasPage.tsx');
const projects = read(base + 'DcaasProjects.tsx');
const css = read(base + 'dcaas.css');

test('all 33 catalogue identities plus ten profile references and 34 client identities are retained', () => {
  const expected = ['gnhr-scale-up-leap-reassessment','wfp-fsa-phase-2','gnhr-central-region','arcelormittal-resettlement','plan-wise-mis','world-bank-enterprise-survey','amini-regenerative-agriculture','acdi-voca-market-prices','kccr-ivr','vgcx','usaid-advance','ashesi-brekusu','agridi','gnhr-northern-region','liberia-household-social-registry','giz-prociv-burkina','world-bank-covid-phone-survey','cabi-maize-farmers','tokyo-child-labour-cocoa','actionaid-power','snv-hortifresh','ccafs-climate-services','giz-energy-audit','leap-3','planting-for-food-and-jobs','leap-2b','gnhr-upper-west','leap-2a','nhis-enrolment','leap-1000','nyu-impact-study','famis-sudan','atp-regional-mis'];
  assert.deepEqual(DCAAS_PROJECTS.slice(0, 33).map(project => project.slug), expected);
  assert.equal(DCAAS_PROJECTS.length, 43);
  assert.equal(new Set(DCAAS_PROJECTS.map(project => project.slug)).size, 43);
  assert.deepEqual(DCAAS_PROJECTS.slice(33).map(project => project.slug), ['scaleup-africa-2022','rdf-2022','bfa-global-2022','kooko-pa-2023','sinapi-aba-2023','rdf-data-collection-2023','ahk-german-industries-2025','bureau-market-research-field-2025','bureau-market-research-platform-2025','pemia-digital-2025']);
  assert.equal(uniqueOptions(DCAAS_PROJECTS.map(project => project.client)).length, 34);
  for (const project of DCAAS_PROJECTS) {
    for (const key of ['title', 'client', 'clientType', 'sector', 'summary', 'model']) assert.ok(project[key], `${project.slug}: ${key}`);
    assert.ok(project.countries.length && project.services.length);
  }
});

test('the public project contract has no financial fields or monetary amounts', () => {
  const allowed = new Set(['slug','title','client','clientType','sector','countries','years','yearEnd','model','services','summary','highlights','featured']);
  for (const project of DCAAS_PROJECTS) {
    assert.ok(Object.keys(project).every(key => allowed.has(key)));
    assert.doesNotMatch(JSON.stringify(project), /[$£€₵]|\b(?:USD|GHS|GBP|EUR)\s*[\d,]|contract\s+value|budget\s*:/i);
  }
  assert.ok(DCAAS_PROJECTS.some(project => project.highlights.some(highlight => /\d/.test(highlight.value))), 'Non-financial figures must not all be removed');
});

test('conflicting dates and disputed highlighted figures are withheld', () => {
  for (const slug of ['wfp-fsa-phase-2', 'ccafs-climate-services']) {
    const project = DCAAS_PROJECTS.find(project => project.slug === slug);
    assert.equal(project.years, undefined);
    assert.equal(project.yearEnd, undefined);
  }
  for (const slug of ['leap-3','gnhr-upper-west','nhis-enrolment']) {
    assert.deepEqual(DCAAS_PROJECTS.find(project => project.slug === slug).highlights, []);
  }
});

test('unfiltered catalogue is complete and whitespace is not a restrictive query', () => {
  assert.equal(filterProjects(DCAAS_PROJECTS, EMPTY_FILTERS).length, 43);
  assert.equal(filterProjects(DCAAS_PROJECTS, { ...EMPTY_FILTERS, query: '  ' }).length, 43);
});

test('query matches client, title, country, service, year and non-financial highlights', () => {
  for (const query of ['world bank', 'FAMIS', 'liberia', 'biometric', '2023', '313,138']) {
    assert.ok(filterProjects(DCAAS_PROJECTS, { ...EMPTY_FILTERS, query }).length, query);
  }
  assert.deepEqual(
    filterProjects(DCAAS_PROJECTS, { ...EMPTY_FILTERS, query: '  fAmIs ' }).map(project => project.slug),
    ['famis-sudan'],
  );
});

test('each filter and combined filters match actual catalogue fields', () => {
  for (const key of ['sector','model','service','country']) {
    const values = uniqueOptions(DCAAS_PROJECTS.flatMap(project => key === 'service' ? project.services : key === 'country' ? project.countries : [project[key]]));
    for (const value of values) {
      const result = filterProjects(DCAAS_PROJECTS, { ...EMPTY_FILTERS, [key]: value });
      assert.ok(result.length, `${key}: ${value}`);
      assert.ok(result.every(project => key === 'service' ? project.services.includes(value) : key === 'country' ? project.countries.includes(value) : project[key] === value));
    }
  }
  const filters = { query: 'registry', sector: 'Social protection', model: 'Platform + field force', service: 'Biometric registration', country: 'Liberia' };
  assert.deepEqual(filterProjects(DCAAS_PROJECTS, filters).map(project => project.slug), ['liberia-household-social-registry']);
});

test('empty results, reset inputs and option ordering are deterministic and data is not mutated', () => {
  const before = JSON.stringify(DCAAS_PROJECTS);
  assert.deepEqual(filterProjects(DCAAS_PROJECTS, { ...EMPTY_FILTERS, query: 'no-such-project-zzz' }), []);
  assert.deepEqual(uniqueOptions(['Z', 'A', 'Z']), ['A','Z']);
  assert.equal(JSON.stringify(DCAAS_PROJECTS), before);
  assert.match(projects, /setFilters\(\{ \.\.\.EMPTY_FILTERS \}\)/);
  assert.match(projects, /No projects match those filters/);
  assert.match(projects, /role="status"/);
});

test('service and process coverage preserves all three models and twelve services', () => {
  assert.equal(DELIVERY_MODELS.length, 3);
  assert.equal(SERVICES.length, 12);
  assert.equal(FIELD_SEQUENCE.length, 4);
  // The supplied catalogue has no qualitative-only reference; do not invent
  // a client assignment just to populate all twelve service filter options.
  assert.equal(new Set(DCAAS_PROJECTS.slice(0, 33).flatMap(project => project.services)).size, 11);
  const order = ['className="dcaas-hero"', 'id="approach"', 'id="services"', 'className="dcaas-field-feature"', 'className="dcaas-process', 'className="dcaas-accountability"', 'id="clients"', '<DcaasProjects', 'className="dcaas-cta"'];
  const positions = order.map(marker => page.indexOf(marker));
  assert.ok(positions.every(position => position >= 0));
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.equal((page.match(/<h1\b/g) || []).length, 1);
  assert.doesNotMatch(page, /'use client'|<header|<footer|ScreenshotMockup|<blockquote/);
  assert.match(projects, /'use client'/);
  assert.match(projects, /<details/);
  assert.doesNotMatch(page + projects, /fetch\(|Date\.now|Math\.random|toLocale|__mockup|<script|<iframe/);
});

test('old URL, shared labels, metadata and central contact route remain consistent', () => {
  const route = read(root + 'src/app/solutions/[slug]/page.tsx');
  assert.match(route, /if \(slug === 'deployments'\) return <DcaasPage \/>/);
  assert.match(route, /pageMetadata\(DCAAS_TITLE, DCAAS_DESCRIPTION, '\/solutions\/deployments'/);
  assert.match(route, /site-assets\/dcaas\/social\.webp/);
  assert.equal(siteHref('/solutions/deployments'), '/esoko-next/solutions/deployments/');
  assert.equal(siteHref('/#contact'), '/esoko-next/#contact');
  assert.match(read(root + 'src/components/site/Navbar.tsx'), /label: 'DCaaS'.*href: '\/solutions\/deployments'/);
  assert.match(read(root + 'src/components/site/Footer.tsx'), /label: 'Data collection \(DCaaS\)'.*href: '\/solutions\/deployments'/);
  assert.match(page, /href="\/#contact"/);
  assert.doesNotMatch(page, /https?:\/\/|mailto:|tel:/);
});

test('selected accurate client marks exist without fabricating missing logos', () => {
  assert.equal(APPROVED_CLIENT_MARKS.length, 9);
  assert.ok(APPROVED_CLIENT_MARKS.some(mark => /Registry programme/.test(mark.name)));
  for (const mark of APPROVED_CLIENT_MARKS) assert.ok(fs.existsSync(root + 'public/site-assets/partners/' + mark.src));
  assert.match(page, /distinctClients\.map/);
  assert.match(page, /<Image/);
});

test('new image derivatives are optimized WebPs with no EXIF or GPS metadata', () => {
  for (const [name, limit] of [['hero.webp',250000],['social.webp',300000]]) {
    const bytes = fs.readFileSync(path.join(root, 'public/site-assets/dcaas', name));
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    assert.ok(bytes.length < limit);
    assert.ok(!bytes.includes(Buffer.from('EXIF')) && !bytes.includes(Buffer.from('XMP ')));
  }
  assert.equal((page.match(/\bpriority\b/g) || []).length, 1);
  assert.match(page, /width=\{1440\} height=\{714\} priority sizes=/);
  assert.doesNotMatch(fs.readdirSync(root + 'public/site-assets/dcaas').join(' '), /\.pdf|\.html|\.js$/i);
});

test('responsive and accessibility safeguards remain scoped to DCaaS', () => {
  assert.match(css, /max-width: 760px/);
  assert.match(css, /max-width: 1000px/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /min-height: 4[48]px/);
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b/i);
  assert.match(projects, /htmlFor="dcaas-search"/);
  assert.match(projects, /aria-controls="dcaas-project-results"/);
});
