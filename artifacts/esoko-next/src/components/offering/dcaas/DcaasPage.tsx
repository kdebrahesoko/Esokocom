import Image from 'next/image';
import Link from '@/i18n/Link';
import { ArrowDown, ArrowRight, Database, MapPinned, ShieldCheck, UsersRound } from 'lucide-react';
import { NEXT_BASE_PATH } from '@/lib/site-links';
import { SECTORS_DATA } from '@/data/sectors';
import { DELIVERY_MODELS, FIELD_SEQUENCE, SERVICES } from './dcaas-content';
import { DcaasProjects } from './DcaasProjects';
import { DCAAS_PROJECTS as ALL } from './dcaas-projects';
import { DcaasBarChart, DcaasYearChart } from './DcaasCharts';
import {
  SECTOR_GROUPS, countryCounts, groupCounts, modelCounts, projectsByStartYear,
  projectsForSector, sectorCounts, serviceCounts,
} from './dcaas-insights';
import './dcaas.css';

export const DCAAS_TITLE = 'Data Collection as a Service (DCaaS) | Esoko';
export const DCAAS_DESCRIPTION = 'Reach rural communities with Esoko’s Insyt technology and experienced field teams. Explore data collection services, delivery models and project experience across public and private sectors.';
const asset = (path: string) => `${NEXT_BASE_PATH}/site-assets/${path}`;

const timeline = projectsByStartYear(ALL);
const countries = countryCounts(ALL);
const groups = groupCounts(ALL);
const linkedSectors = SECTORS_DATA
  .map(sector => ({ sector, count: projectsForSector(sector.slug, ALL).length }))
  .filter(entry => entry.count > 0);
const undocumentedNote = timeline.undocumented
  ? ` ${timeline.undocumented} ${timeline.undocumented === 1 ? 'project has' : 'projects have'} no documented year and ${timeline.undocumented === 1 ? 'is' : 'are'} not plotted.`
  : '';

/** Service copy and charts stay on the server; the catalogue is the only client island. */
export function DcaasPage() {
  return <main className="esoko-home dcaas-page" id="dcaas-top">
    <section className="dcaas-hero" aria-labelledby="dcaas-title">
      <div className="dcaas-hero-copy">
        <p className="dcaas-kicker"><span aria-hidden="true" /> Data Collection as a Service (DCaaS)</p>
        <h1 id="dcaas-title">Data collection that reaches the people your programme is for.</h1>
        <div className="dcaas-hero-side">
          <p className="dcaas-lede">From a focused research study to a national household registry, Esoko brings trained field teams and Insyt technology together to collect, check and deliver useful data.</p>
          <div className="dcaas-hero-actions">
            <Link className="dcaas-button dcaas-button-primary" href="/#contact">Talk through your project <ArrowRight aria-hidden="true" size={18} /></Link>
            <Link className="dcaas-text-link" href="#approach">See how we work <ArrowDown aria-hidden="true" size={18} /></Link>
          </div>
        </div>
      </div>
      <figure className="dcaas-hero-art">
        <Image src={asset('dcaas/hero.webp')} width={1600} height={620} priority sizes="(max-width: 1320px) 100vw, 1280px" alt="Illustration: two farmers review a mobile survey in a field while validated records flow to a web dashboard with charts and mapped plots." />
        <figcaption>Illustrative image</figcaption>
      </figure>
      <dl className="dcaas-glance" aria-label="DCaaS at a glance">
        <div><dt>Project experience since</dt><dd>{timeline.first}</dd></div>
        <div><dt>Countries in project experience</dt><dd>{countries.length}</dd></div>
        <div><dt>Delivery models</dt><dd>{DELIVERY_MODELS.length}</dd></div>
        <div><dt>Service lines</dt><dd>{SERVICES.length}</dd></div>
      </dl>
    </section>

    <section className="dcaas-section dcaas-approach" id="approach">
      <div className="dcaas-approach-head">
        <div className="dcaas-section-heading">
          <h2>Choose the support your assignment needs.</h2>
          <p>Bring your own team, draw on ours, or put the technology and fieldwork together under one plan.</p>
        </div>
        <DcaasBarChart title="How projects were delivered" note="Projects by delivery model, from Esoko’s documented project experience." data={modelCounts(ALL)} />
      </div>
      <div className="dcaas-models">
        {DELIVERY_MODELS.map((item, index) => <article className={`dcaas-model${index === 2 ? ' dcaas-model-featured' : ''}`} key={item.name}>
          <span className="dcaas-model-mark" aria-hidden="true">{index === 0 ? <Database /> : index === 1 ? <UsersRound /> : <MapPinned />}</span>
          <h3>{item.name}</h3><p className="dcaas-model-fit">{item.fit}</p><p>{item.description}</p>
        </article>)}
      </div>
      <Link className="dcaas-inline-link" href="/products-services/">Explore Insyt products and services <ArrowRight aria-hidden="true" size={18} /></Link>
    </section>

    <section className="dcaas-service-section" id="services">
      <div className="dcaas-service-intro">
        <h2>From a household interview to a market-wide picture.</h2>
        <p>Quantitative and qualitative work, designed around the questions, communities and decisions at stake.</p>
        <figure>
          <Image src={asset('dcaas/household-interview.webp')} width={1200} height={896} sizes="(max-width: 760px) 100vw, 36vw" alt="Illustration: a field officer with an orange tablet speaks with an elder and a mother and child outside a rural home." />
          <figcaption className="dcaas-image-caption">Illustrative image</figcaption>
        </figure>
        <DcaasBarChart title="Most-used services" note="Projects that included each service. Most projects combine several services." data={serviceCounts(ALL).slice(0, 6)} tone="forest" />
      </div>
      <div className="dcaas-service-list">
        {SERVICES.map(([title, description]) => <article className="dcaas-service-row" key={title}>
          <h3>{title}</h3><p>{description}</p>
        </article>)}
      </div>
    </section>

    <section className="dcaas-dashboard-feature" aria-labelledby="dcaas-dashboard-title">
      <figure className="dcaas-dashboard-photo">
        <Image src={asset('dcaas/field-to-dashboard.webp')} width={1000} height={1015} sizes="(max-width: 760px) 100vw, 46vw" alt="Illustration: field records travel from a farm to a laptop dashboard showing charts, a records table and mapped farm plots." />
        <figcaption>Illustrative image</figcaption>
      </figure>
      <div className="dcaas-dashboard-copy">
        <h2 id="dcaas-dashboard-title">From the field to your dashboard.</h2>
        <p>Collect offline on Android, map locations with GPS and follow progress on the web. Records arrive structured and checked, ready for your team to analyse or move into your own systems.</p>
        <ul>
          <li>Offline collection that syncs when a connection returns</li>
          <li>GPS locations and mapped plots alongside survey answers</li>
          <li>Dashboards, exports or transfer to an existing system</li>
        </ul>
      </div>
    </section>

    <section className="dcaas-field-feature" aria-labelledby="dcaas-field-title">
      <div className="dcaas-field-copy">
        <h2 id="dcaas-field-title">The field sets the terms.</h2>
        <p>Some assignments need offline collection. Others call for phone interviews, mapped locations, feedback channels or data that can move into an existing system. We shape the setup around the task and the people taking part.</p>
      </div>
      <figure className="dcaas-field-photo">
        <Image src={asset('dcaas/collection-channels.webp')} width={1600} height={947} sizes="(max-width: 1240px) 100vw, 1200px" alt="Illustration of four collection channels meeting at an agreed hand-off: offline field collection, phone interviews, mapped locations, and local engagement and feedback." />
        <figcaption>Illustrative image</figcaption>
      </figure>
    </section>

    <section className="dcaas-process dcaas-section">
      <div className="dcaas-section-heading dcaas-process-heading"><h2>Clear hand-offs at every stage.</h2><p>We agree the work with your team first, then keep the data moving through a process people can follow.</p></div>
      <ol className="dcaas-sequence">
        {FIELD_SEQUENCE.map(([title, description], index) => <li key={title}><span className="dcaas-sequence-number">{index + 1}</span><h3>{title}</h3><p>{description}</p></li>)}
      </ol>
    </section>

    <section className="dcaas-accountability" aria-labelledby="dcaas-respect-title">
      <figure>
        <Image src={asset('dcaas/biometric-registration.webp')} width={1200} height={896} sizes="(max-width: 760px) 100vw, 44vw" alt="Illustration: a field officer with a tablet guides an older woman through fingerprint registration." />
        <figcaption>Illustrative image</figcaption>
      </figure>
      <div>
        <span className="dcaas-accountability-mark"><ShieldCheck size={24} aria-hidden="true" /></span>
        <h2 id="dcaas-respect-title">Good fieldwork starts with respect.</h2>
        <p>Programme teams and communities should understand what information is being collected and why. Field plans can include sensitization, safeguarding protocols, supervised review and feedback routes shaped to the assignment.</p>
      </div>
    </section>

    <section className="dcaas-sectors dcaas-section" id="sectors" aria-labelledby="dcaas-sectors-title">
      <div className="dcaas-sectors-intro">
        <div className="dcaas-section-heading">
          <h2 id="dcaas-sectors-title">Public and private sector experience.</h2>
          <p>Projects are grouped by the documented type of organization that commissioned the work. Where a type is not documented, we say so rather than guess.</p>
        </div>
        <figure>
          <Image src={asset('dcaas/cocoa-field-data.webp')} width={1200} height={805} sizes="(max-width: 760px) 100vw, 40vw" alt="Illustration: a young woman records information on a phone while an older farmer holds an open cocoa pod." />
          <figcaption>Illustrative image</figcaption>
        </figure>
      </div>
      <div className="dcaas-groups">
        {SECTOR_GROUPS.map(group => {
          const count = groups.find(datum => datum.label === group.name)?.value ?? 0;
          return count ? <div className="dcaas-group" key={group.name}>
            <strong>{count}</strong><h3>{group.name}</h3><p>{group.description}</p>
          </div> : null;
        })}
      </div>
      <div className="dcaas-chart-grid">
        <DcaasBarChart title="Projects by sector" note="Each project is counted once, under its main sector." data={sectorCounts(ALL)} />
        <DcaasBarChart title="Projects by country" note="A project delivered in several countries counts once in each." data={countries} tone="forest" />
      </div>
      <div className="dcaas-sector-links">
        <h3>See this experience on our sector pages</h3>
        <ul>
          {linkedSectors.map(({ sector, count }) => <li key={sector.slug}>
            <Link href={`/sectors/${sector.slug}#dcaas-experience`}><span>{sector.name}</span><span>{count} {count === 1 ? 'project' : 'projects'}</span><ArrowRight size={18} aria-hidden="true" /></Link>
          </li>)}
        </ul>
        <p>A project can appear on more than one sector page, for example a government agriculture programme.</p>
      </div>
    </section>

    <section className="dcaas-timeline" aria-label="Project experience over time">
      <DcaasYearChart title="Project experience over time" note={`Projects by first year of work, ${timeline.first}–${timeline.last}.${undocumentedNote}`} data={timeline.data} />
    </section>

    <DcaasProjects />

    <section className="dcaas-cta">
      <div className="dcaas-cta-copy"><h2>Tell us who you need to reach, and what you need to learn.</h2><p>Share the population, area and timing. We can talk through a practical delivery model for your programme or study.</p></div>
      <Link className="dcaas-button" href="/#contact">Discuss your project <ArrowRight size={18} aria-hidden="true" /></Link>
    </section>
    <div className="dcaas-back-to-top"><Link className="dcaas-inline-link" href="#dcaas-top">Back to top</Link></div>
  </main>;
}
