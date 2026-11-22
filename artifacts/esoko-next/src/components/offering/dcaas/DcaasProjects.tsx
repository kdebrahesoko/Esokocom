'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { DCAAS_PROJECTS } from './dcaas-projects';
import { EMPTY_FILTERS, filterProjects, uniqueOptions, type ProjectFilters } from './project-filters';

const options = {
  sector: uniqueOptions(DCAAS_PROJECTS.map(project => project.sector)),
  model: uniqueOptions(DCAAS_PROJECTS.map(project => project.model)),
  service: uniqueOptions(DCAAS_PROJECTS.flatMap(project => project.services)),
  country: uniqueOptions(DCAAS_PROJECTS.flatMap(project => project.countries)),
};
const selects = [
  ['sector', 'Sector', 'All sectors'],
  ['model', 'Delivery model', 'All models'],
  ['service', 'Service', 'All services'],
  ['country', 'Country', 'All countries'],
] as const;

/** Initial SSR includes every project; filtering is progressive enhancement. */
export function DcaasProjects() {
  const [filters, setFilters] = useState<ProjectFilters>({ ...EMPTY_FILTERS });
  const visible = useMemo(() => filterProjects(DCAAS_PROJECTS, filters), [filters]);
  const hasFilters = Object.values(filters).some(value => value.trim());
  const update = (key: keyof ProjectFilters, value: string) => setFilters(previous => ({ ...previous, [key]: value }));
  const reset = () => setFilters({ ...EMPTY_FILTERS });

  return <section className="dcaas-projects-section" id="projects" aria-labelledby="dcaas-projects-title">
    <div className="dcaas-projects-heading">
      <div>
        <p className="dcaas-kicker">Project experience</p>
        <h2 id="dcaas-projects-title">Work across countries and sectors.</h2>
        <p>Browse by project, client, service or location. Open a project for its scope and highlights.</p>
      </div>
      <div className="dcaas-projects-total"><strong>{DCAAS_PROJECTS.length}</strong><span>project references</span></div>
    </div>
    <div className="dcaas-filters" role="search" aria-label="Filter project references">
      <label className="dcaas-search-field" htmlFor="dcaas-search">
        <span>Search all projects</span>
        <span className="dcaas-search-input"><Search size={18} aria-hidden="true" />
          <input id="dcaas-search" type="search" value={filters.query} onChange={event => update('query', event.target.value)} placeholder="Client, country, project or keyword" aria-controls="dcaas-project-results" />
        </span>
      </label>
      {selects.map(([key, label, all]) => <label key={key} htmlFor={`dcaas-${key}`}>
        <span>{label}</span>
        <select id={`dcaas-${key}`} value={filters[key]} onChange={event => update(key, event.target.value)} aria-controls="dcaas-project-results">
          <option value="">{all}</option>
          {options[key].map(value => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>)}
    </div>
    <div className="dcaas-results-line">
      <p role="status" aria-live="polite" aria-atomic="true">{hasFilters ? `${visible.length} of ${DCAAS_PROJECTS.length} projects shown` : `${DCAAS_PROJECTS.length} projects`}</p>
      {hasFilters && <button className="dcaas-reset" type="button" onClick={reset}>Clear filters</button>}
    </div>
    <div id="dcaas-project-results">
      {visible.length ? <div className="dcaas-project-list">
        {visible.map(project => <details className="dcaas-project" key={project.slug} id={`project-${project.slug}`}>
          <summary>
            <span className="dcaas-project-period">{project.years ?? 'Project reference'}</span>
            <span className="dcaas-project-main">
              <strong>{project.title}</strong>
              <span>{project.client} <i aria-hidden="true">/</i> {project.countries.join(', ')}</span>
            </span>
            <span className="dcaas-project-tags"><i>{project.sector}</i><i>{project.model}</i></span>
            <ChevronDown className="dcaas-project-chevron" size={20} aria-hidden="true" />
          </summary>
          <div className="dcaas-project-detail">
            <p>{project.summary}</p>
            <dl>
              <div><dt>Client type</dt><dd>{project.clientType}</dd></div>
              <div><dt>Services</dt><dd>{project.services.join(', ')}</dd></div>
              {project.highlights.length > 0 && <div className="dcaas-project-highlights">
                <dt>Selected scope highlights</dt>
                <dd>{project.highlights.map(highlight => <span key={`${highlight.value}-${highlight.label}`}><strong>{highlight.value}</strong> {highlight.label}</span>)}</dd>
              </div>}
            </dl>
          </div>
        </details>)}
      </div> : <div className="dcaas-empty-state">
        <span className="dcaas-empty-icon"><Search size={24} aria-hidden="true" /></span>
        <h3>No projects match those filters.</h3>
        <p>Try another word or clear the filters to see all project references.</p>
        <button className="dcaas-button dcaas-button-secondary" type="button" onClick={reset}>Show all projects</button>
      </div>}
    </div>
  </section>;
}
