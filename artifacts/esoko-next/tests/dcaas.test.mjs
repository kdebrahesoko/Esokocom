import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DCAAS_PROJECTS } from '../src/components/offering/dcaas/dcaas-projects.ts';
import { DELIVERY_MODELS, FIELD_SEQUENCE, SERVICES } from '../src/components/offering/dcaas/dcaas-content.ts';
import {
  EMPTY_FILTERS, filterProjects, uniqueOptions,
  SECTOR_PAGE_SLUGS, countryCounts, groupCounts, modelCounts, projectHref, projectsByStartYear,
  projectsForSector, sectorGroup, serviceCounts, startYear, yearLabel,
} from '../src/components/offering/dcaas/dcaas-insights.ts';
import { siteHref } from '../src/lib/site-links.ts';

const root = 'artifacts/esoko-next/';
const base = root + 'src/components/offering/dcaas/';
const read = file => fs.readFileSync(file, 'utf8');
const page = read(base + 'DcaasPage.tsx');
const projects = read(base + 'DcaasProjects.tsx');
const css = read(base + 'dcaas.css');

test('all project records are retained with complete, anonymized public fields', () => {
  assert.ok(DCAAS_PROJECTS.length >= 40);
  assert.equal(new Set(DCAAS_PROJECTS.map(project => project.slug)).size, DCAAS_PROJECTS.length);
  for (const project of DCAAS_PROJECTS) {
    for (const key of ['title', 'clientType', 'sector', 'summary', 'model']) assert.ok(project[key], `${project.slug}: ${key}`);
    assert.ok(project.countries.length && project.services.length);
    assert.equal('client' in project, false);
  }
});

test('no client or commissioning organization names appear in public project data or pages', () => {
  const names = /world bank|unicef|usaid|\bgiz\b|plan international|arcelor|actionaid|\bcabi\b|\bsnv\b|\bnyu\b|new york university|tokyo|ashesi|\bwfp\b|world food|\bfao\b|ccafs|icrisat|kccr|vgcx|amini|acdi|agridi|scaleup|\brdf\b|bfa global|kooko|sinapi|\bahk\b|bureau of market|pemia|genkey|ministry of|mogcsp|\babt\b/i;
  const text = JSON.stringify(DCAAS_PROJECTS) + page + projects + read(base + 'dcaas-content.ts');
  assert.doesNotMatch(text, names);
  assert.doesNotMatch(page + projects, /project references|distinctClients|APPROVED_CLIENT_MARKS|id="clients"/);
});

test('the public project contract has no financial fields or monetary amounts', () => {
  const allowed = new Set(['slug','title','clientType','sector','countries','years','yearEnd','model','services','summary','highlights','featured']);
  for (const project of DCAAS_PROJECTS) {
    assert.ok(Object.keys(project).every(key => allowed.has(key)));
    assert.doesNotMatch(JSON.stringify(project), /[$£€₵]|\b(?:USD|GHS|GBP|EUR)\s*[\d,]|contract\s+value|budget\s*:/i);
  }
  assert.ok(DCAAS_PROJECTS.some(project => project.highlights.some(highlight => /\d/.test(highlight.value))), 'Non-financial figures must not all be removed');
});

test('conflicting dates and disputed highlighted figures are withheld', () => {
  for (const slug of ['fsa-phase-2-verification', 'climate-services-farmer-profiling']) {
    const project = DCAAS_PROJECTS.find(project => project.slug === slug);
    assert.equal(project.years, undefined);
    assert.equal(project.yearEnd, undefined);
    assert.equal(yearLabel(project), 'Year not documented');
  }
  for (const slug of ['leap-3','gnhr-upper-west','nhis-enrolment']) {
    assert.deepEqual(DCAAS_PROJECTS.find(project => project.slug === slug).highlights, []);
  }
});

test('unfiltered catalogue is complete and whitespace is not a restrictive query', () => {
  assert.equal(filterProjects(DCAAS_PROJECTS, EMPTY_FILTERS).length, DCAAS_PROJECTS.length);
  assert.equal(filterProjects(DCAAS_PROJECTS, { ...EMPTY_FILTERS, query: '  ' }).length, DCAAS_PROJECTS.length);
});

test('query matches title, country, service, year and non-financial highlights', () => {
  for (const query of ['enterprise survey', 'FAMIS', 'liberia', 'biometric', '2023', '313,138']) {
    assert.ok(filterProjects(DCAAS_PROJECTS, { ...EMPTY_FILTERS, query }).length, query);
  }
  assert.deepEqual(
    filterProjects(DCAAS_PROJECTS, { ...EMPTY_FILTERS, query: '  fAmIs ' }).map(project => project.slug),
    ['famis-sudan'],
  );
});

test('each filter and combined filters match actual catalogue fields', () => {
  assert.ok(filterProjects(DCAAS_PROJECTS, { ...EMPTY_FILTERS, group: 'Public sector' }).every(project => sectorGroup(project) === 'Public sector'));
  for (const key of ['sector','model','service','country']) {
    const values = uniqueOptions(DCAAS_PROJECTS.flatMap(project => key === 'service' ? project.services : key === 'country' ? project.countries : [project[key]]));
    for (const value of values) {
      const result = filterProjects(DCAAS_PROJECTS, { ...EMPTY_FILTERS, [key]: value });
      assert.ok(result.length, `${key}: ${value}`);
      assert.ok(result.every(project => key === 'service' ? project.services.includes(value) : key === 'country' ? project.countries.includes(value) : project[key] === value));
    }
  }
  const filters = { ...EMPTY_FILTERS, query: 'registry', sector: 'Social protection', model: 'Platform + field force', service: 'Biometric registration', country: 'Liberia' };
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
  const order = ['className="dcaas-hero"', 'id="approach"', 'id="services"', 'className="dcaas-dashboard-feature"', 'className="dcaas-field-feature"', 'className="dcaas-process', 'className="dcaas-accountability"', 'id="sectors"', '<DcaasProjects', 'className="dcaas-cta"'];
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
  const route = read(root + 'src/app/[locale]/solutions/[slug]/page.tsx');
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

test('charts are derived from the catalogue and never invent figures', () => {
  const timeline = projectsByStartYear(DCAAS_PROJECTS);
  const dated = DCAAS_PROJECTS.filter(project => startYear(project) !== undefined).length;
  assert.equal(timeline.dated, dated);
  assert.equal(timeline.undocumented, DCAAS_PROJECTS.length - dated);
  assert.equal(timeline.data.reduce((sum, datum) => sum + datum.value, 0), dated);
  assert.equal(groupCounts(DCAAS_PROJECTS).reduce((sum, datum) => sum + datum.value, 0), DCAAS_PROJECTS.length);
  assert.equal(modelCounts(DCAAS_PROJECTS).reduce((sum, datum) => sum + datum.value, 0), DCAAS_PROJECTS.length);
  assert.equal(countryCounts(DCAAS_PROJECTS).find(datum => datum.label === 'Mali').value, 1);
  assert.ok(serviceCounts(DCAAS_PROJECTS).every(datum => datum.value <= DCAAS_PROJECTS.length));
  // The public page lists sectors, countries and organization types without project counts.
  assert.doesNotMatch(page, /<DcaasYearChart|Projects by sector|Projects by country|Project experience since/);
  assert.doesNotMatch(page, /\{count\}/);
  assert.match(page, /yearsOfExperience\} years/);
  assert.match(read(base + 'DcaasCharts.tsx'), /sr-only/);
});

test('sector pages link related projects grouped into public and private sector', () => {
  for (const slug of SECTOR_PAGE_SLUGS) assert.ok(projectsForSector(slug, DCAAS_PROJECTS).length, slug);
  assert.deepEqual(projectsForSector('education', DCAAS_PROJECTS), []);
  assert.deepEqual(projectsForSector('renewable-energy', DCAAS_PROJECTS), []);
  assert.ok(projectsForSector('government', DCAAS_PROJECTS).some(project => project.slug === 'planting-for-food-and-jobs'));
  assert.equal(projectHref({ slug: 'leap-3' }), '/solutions/deployments#project-leap-3');
  const detail = read(root + 'src/components/offering/SectorDetailPage.tsx');
  assert.match(detail, /<SectorDcaasProjects slug=\{sector\.slug\}/);
  assert.match(read(root + 'src/components/offering/SectorsPage.tsx'), /<SectorsDcaasGroups \/>/);
  assert.match(read(root + 'src/components/offering/SectorDcaasProjects.tsx'), /if \(!projects\.length\) return null/);
  assert.match(projects, /id=\{`project-\$\{project\.slug\}`\}/);
});

test('new image derivatives are optimized WebPs with no EXIF or GPS metadata', () => {
  for (const [name, limit] of [['hero.webp',250000],['social.webp',300000],['field-to-dashboard.webp',200000],['collection-channels.webp',200000],['household-interview.webp',200000],['biometric-registration.webp',200000],['cocoa-field-data.webp',200000]]) {
    const bytes = fs.readFileSync(path.join(root, 'public/site-assets/dcaas', name));
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    assert.ok(bytes.length < limit);
    assert.ok(!bytes.includes(Buffer.from('EXIF')) && !bytes.includes(Buffer.from('XMP ')));
  }
  assert.equal((page.match(/\bpriority\b/g) || []).length, 1);
  assert.match(page, /hero\.webp'\)\} width=\{1600\} height=\{620\} priority sizes=/);
  assert.equal((page.match(/Illustrative image/g) || []).length, (page.match(/<Image\b/g) || []).length);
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
