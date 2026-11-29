import type { DcaasProject } from './dcaas-projects';

/**
 * Derived, deterministic views of the curated DCaaS catalogue. Every figure
 * shown on the DCaaS and sector pages is computed here from the catalogue;
 * nothing is typed in by hand, so charts cannot drift from the project list.
 * This module has no runtime imports so it can be tested directly with node.
 */

export type ChartDatum = { label: string; value: number };

export type SectorGroup = 'Public sector' | 'Private sector' | 'NGOs and research' | 'Not specified';

export const SECTOR_GROUPS: { name: SectorGroup; description: string }[] = [
  { name: 'Public sector', description: 'Government programmes and multilateral agencies' },
  { name: 'Private sector', description: 'Companies, financial institutions and rural enterprises' },
  { name: 'NGOs and research', description: 'Non-profit programmes, universities and research institutes' },
  { name: 'Not specified', description: 'Organization type not documented in the supplied sources' },
];

// Grouping follows the documented organization type only. Unknown types are
// never guessed into a group; they fall through to "Not specified".
const GROUP_BY_TYPE: Record<string, SectorGroup> = {
  'Government': 'Public sector',
  'UN & multilateral': 'Public sector',
  'Private sector': 'Private sector',
  'Financial institution': 'Private sector',
  'Rural enterprise': 'Private sector',
  'NGO': 'NGOs and research',
  'Academic & research': 'NGOs and research',
};

export function sectorGroup(project: DcaasProject): SectorGroup {
  return GROUP_BY_TYPE[project.clientType] ?? 'Not specified';
}

/** First documented year of work, or undefined when no year is documented. */
export function startYear(project: DcaasProject): number | undefined {
  const match = project.years?.match(/\d{4}/);
  return match ? Number(match[0]) : undefined;
}

export const YEAR_NOT_DOCUMENTED = 'Year not documented';

export function yearLabel(project: DcaasProject): string {
  return project.years ?? YEAR_NOT_DOCUMENTED;
}

/** Count occurrences, highest first, ties alphabetical (stable for SSR). */
export function countBy(values: string[]): ChartDatum[] {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value || (a.label < b.label ? -1 : a.label > b.label ? 1 : 0));
}

/** Projects by first year of work, including empty years so spacing is honest. */
export function projectsByStartYear(projects: DcaasProject[]) {
  const years = projects.map(startYear).filter((year): year is number => year !== undefined);
  const first = Math.min(...years);
  const last = Math.max(...years);
  const data: ChartDatum[] = [];
  for (let year = first; year <= last; year += 1) {
    data.push({ label: String(year), value: years.filter(value => value === year).length });
  }
  return { data, dated: years.length, undocumented: projects.length - years.length, first, last };
}

export function groupCounts(projects: DcaasProject[]): ChartDatum[] {
  return SECTOR_GROUPS.map(group => ({ label: group.name, value: projects.filter(project => sectorGroup(project) === group.name).length }))
    .filter(datum => datum.value > 0);
}

export const sectorCounts = (projects: DcaasProject[]) => countBy(projects.map(project => project.sector));
export const modelCounts = (projects: DcaasProject[]) => countBy(projects.map(project => project.model));
/** Multi-country projects count once in each country. */
export const countryCounts = (projects: DcaasProject[]) => countBy(projects.flatMap(project => project.countries));
/** Projects usually use several services; each service is counted once per project. */
export const serviceCounts = (projects: DcaasProject[]) => countBy(projects.flatMap(project => [...new Set(project.services)]));

/**
 * Links DCaaS projects to the existing /sectors/[slug] pages. A project can
 * appear under more than one sector page. Sectors with no documented match
 * (for example Education) intentionally return no projects.
 */
const SECTOR_PAGE_MATCHERS: Record<string, (project: DcaasProject) => boolean> = {
  'agriculture': project => project.sector === 'Agriculture',
  'government': project => project.clientType === 'Government' || project.sector === 'Social protection',
  'ngos-development': project => project.clientType === 'NGO' || project.clientType === 'UN & multilateral',
  'sustainability': project => project.sector === 'Climate' || project.slug === 'regenerative-agriculture-monitoring',
  'financial-inclusion': project => project.clientType === 'Financial institution',
  'supply-chain': project => project.services.includes('Market data'),
};

export function projectsForSector(slug: string, projects: DcaasProject[]): DcaasProject[] {
  const matches = SECTOR_PAGE_MATCHERS[slug];
  if (!matches) return [];
  return projects.filter(matches).sort((a, b) => (startYear(b) ?? -1) - (startYear(a) ?? -1));
}

export const SECTOR_PAGE_SLUGS = Object.keys(SECTOR_PAGE_MATCHERS);

export const DCAAS_ROUTE = '/solutions/deployments';
export const projectHref = (project: DcaasProject) => `${DCAAS_ROUTE}#project-${project.slug}`;

export type ProjectFilters = {
  query: string;
  group: string;
  sector: string;
  model: string;
  service: string;
  country: string;
};

export const EMPTY_FILTERS: ProjectFilters = { query: '', group: '', sector: '', model: '', service: '', country: '' };

export function uniqueOptions(values: string[]): string[] {
  // Code-point order is deterministic during SSR and browser hydration.
  return [...new Set(values)].sort();
}

/** Organization names are not part of the public catalogue or its search. */
export function filterProjects(projects: DcaasProject[], filters: ProjectFilters): DcaasProject[] {
  const needle = filters.query.trim().toLowerCase();
  return projects.filter(project => {
    const text = [
      project.title, project.sector, sectorGroup(project),
      project.countries.join(' '), project.summary, project.services.join(' '),
      project.model, yearLabel(project),
      project.highlights.map(highlight => `${highlight.value} ${highlight.label}`).join(' '),
    ].join(' ').toLowerCase();
    return (!needle || text.includes(needle))
      && (!filters.group || sectorGroup(project) === filters.group)
      && (!filters.sector || project.sector === filters.sector)
      && (!filters.model || project.model === filters.model)
      && (!filters.service || project.services.includes(filters.service))
      && (!filters.country || project.countries.includes(filters.country));
  });
}
