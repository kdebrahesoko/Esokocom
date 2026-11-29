import { ArrowRight } from 'lucide-react';
import { SiteLink } from '@/components/site/SiteLink';
import { DCAAS_PROJECTS } from './dcaas/dcaas-projects';
import { SECTORS_DATA } from '@/data/sectors';
import { DCAAS_ROUTE, SECTOR_GROUPS, projectsForSector, sectorGroup } from './dcaas/dcaas-insights';

/** Public/private grouping of DCaaS project experience across sector pages. */
export function SectorsDcaasGroups() {
  const groups = SECTOR_GROUPS
    .map(group => ({
      ...group,
      sectors: SECTORS_DATA
        .map(sector => ({ sector, count: projectsForSector(sector.slug, DCAAS_PROJECTS).filter(project => sectorGroup(project) === group.name).length }))
        .filter(entry => entry.count > 0),
    }))
    .filter(group => group.name === 'Public sector' || group.name === 'Private sector');

  return (
    <section aria-labelledby="sectors-dcaas-title" className="border-t border-gray-100 bg-white py-24">
      <div className="container mx-auto px-4 md:px-6">
        <div className="mb-12 max-w-3xl">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.16em] text-emerald-700">Data collection project experience</p>
          <h2 id="sectors-dcaas-title" className="text-3xl font-heading font-bold text-gray-900 md:text-5xl">Public and private sector work</h2>
          <p className="mt-5 text-lg leading-relaxed text-gray-600">
            Where Esoko’s field and platform projects sit, grouped by the type of organization involved. Open a sector to see its projects and years.
          </p>
        </div>
        <div className="grid gap-10 lg:grid-cols-2">
          {groups.map(group => (
            <div key={group.name}>
              <div className="border-b-2 border-gray-900 pb-3">
                <h3 className="text-2xl font-heading font-bold text-gray-900">{group.name}</h3>
                <p className="mt-1 text-gray-600">{group.description}</p>
              </div>
              <ul>
                {group.sectors.map(({ sector, count }) => (
                  <li key={sector.slug} className="border-b border-gray-200">
                    <SiteLink href={`/sectors/${sector.slug}#dcaas-experience`} className="group flex min-h-[60px] items-center justify-between gap-4 py-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700">
                      <span className="font-semibold text-gray-900 group-hover:text-emerald-800 group-hover:underline">{sector.name}</span>
                      <span className="flex items-center gap-3 text-sm text-gray-600">{count} {count === 1 ? 'project' : 'projects'}<ArrowRight className="h-4 w-4 text-emerald-700" aria-hidden="true" /></span>
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm text-gray-600">A project can count under more than one sector. Projects run with NGOs, research institutes or an undocumented organization type are listed on the full project page.</p>
        <SiteLink href={DCAAS_ROUTE + '#projects'} className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-emerald-800 hover:underline">
          See all data collection projects <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </SiteLink>
      </div>
    </section>
  );
}
