import type { DcaasProject } from './dcaas-projects';

export type ProjectFilters = {
  query: string;
  sector: string;
  model: string;
  service: string;
  country: string;
};

export const EMPTY_FILTERS: ProjectFilters = { query: '', sector: '', model: '', service: '', country: '' };

export function uniqueOptions(values: string[]): string[] {
  // Code-point order is deterministic during SSR and browser hydration.
  return [...new Set(values)].sort();
}

export function filterProjects(projects: DcaasProject[], filters: ProjectFilters): DcaasProject[] {
  const needle = filters.query.trim().toLowerCase();
  return projects.filter(project => {
    const text = [
      project.title, project.client, project.clientType, project.sector,
      project.countries.join(' '), project.summary, project.services.join(' '),
      project.model, project.years ?? '',
      project.highlights.map(highlight => `${highlight.value} ${highlight.label}`).join(' '),
    ].join(' ').toLowerCase();
    return (!needle || text.includes(needle))
      && (!filters.sector || project.sector === filters.sector)
      && (!filters.model || project.model === filters.model)
      && (!filters.service || project.services.includes(filters.service))
      && (!filters.country || project.countries.includes(filters.country));
  });
}
