import { ArrowRight } from 'lucide-react';
import { SiteLink } from '@/components/site/SiteLink';
import { DCAAS_PROJECTS } from './dcaas/dcaas-projects';
import { DCAAS_ROUTE, SECTOR_GROUPS, projectHref, projectsForSector, sectorGroup, yearLabel } from './dcaas/dcaas-insights';

/**
 * Related DCaaS project experience for one sector page, grouped into public
 * and private sector work. Renders nothing for sectors with no documented
 * projects, so no sector page shows an empty or padded list.
 */
export function SectorDcaasProjects({ slug, sectorName }: { slug: string; sectorName: string }) {
  const projects = projectsForSector(slug, DCAAS_PROJECTS);
  if (!projects.length) return null;
  const groups = SECTOR_GROUPS
    .map(group => ({ ...group, projects: projects.filter(project => sectorGroup(project) === group.name) }))
    .filter(group => group.projects.length);

  return (
    <section id="dcaas-experience" aria-labelledby="dcaas-experience-title" className="scroll-mt-28 border-t border-gray-100 bg-white py-24">
      <div className="container mx-auto px-4 md:px-6">
        <div className="mb-12 grid gap-6 md:grid-cols-[1.1fr_0.9fr] md:items-end">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.16em] text-emerald-700">Data collection project experience</p>
            <h2 id="dcaas-experience-title" className="text-3xl font-heading font-bold text-gray-900 md:text-4xl">
              {groups.length > 1 ? `${sectorName} projects, public and private` : `${sectorName} projects: ${groups[0].name.toLowerCase()}`}
            </h2>
          </div>
          <p className="text-lg leading-relaxed text-gray-600">
            Field and platform work from Esoko’s Data Collection as a Service experience, grouped by the type of organization involved. Each project links to its full summary.
          </p>
        </div>
        <div className={`grid gap-10 ${groups.length > 1 ? 'lg:grid-cols-2' : ''}`}>
          {groups.map(group => (
            <div key={group.name}>
              <div className="flex items-baseline justify-between gap-4 border-b-2 border-gray-900 pb-3">
                <h3 className="text-xl font-heading font-bold text-gray-900">{group.name}</h3>
                <span className="text-sm text-gray-600">{group.projects.length} {group.projects.length === 1 ? 'project' : 'projects'}</span>
              </div>
              <ul>
                {group.projects.map(project => (
                  <li key={project.slug} className="border-b border-gray-200">
                    <SiteLink href={projectHref(project)} className="group grid min-h-[64px] grid-cols-[6.5rem_1fr_auto] items-center gap-4 py-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700">
                      <span className={`text-sm tabular-nums text-gray-600 ${project.years ? '' : 'italic'}`}>{yearLabel(project)}</span>
                      <span>
                        <span className="block font-semibold leading-snug text-gray-900 group-hover:text-emerald-800 group-hover:underline">{project.title}</span>
                        <span className="mt-0.5 block text-sm text-gray-600">{project.countries.join(', ')} · {project.model}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <SiteLink href={DCAAS_ROUTE} className="mt-10 inline-flex min-h-11 items-center gap-2 font-semibold text-emerald-800 hover:underline">
          Explore all data collection project experience <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </SiteLink>
      </div>
    </section>
  );
}
