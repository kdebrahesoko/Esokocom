import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight, Compass, Database, MapPinned, ShieldCheck, UsersRound } from 'lucide-react';
import { NEXT_BASE_PATH } from '@/lib/site-links';
import { APPROVED_CLIENT_MARKS, DELIVERY_MODELS, FIELD_SEQUENCE, SERVICES } from './dcaas-content';
import { DCAAS_PROJECTS } from './dcaas-projects';
import { uniqueOptions } from './project-filters';
import { DcaasProjects } from './DcaasProjects';
import './dcaas.css';

export const DCAAS_TITLE = 'Data Collection as a Service (DCaaS) | Esoko';
export const DCAAS_DESCRIPTION = 'Reach rural communities with Esoko’s Insyt technology and experienced field teams. Explore data collection services, delivery models and project experience.';
const asset = (path: string) => `${NEXT_BASE_PATH}/site-assets/${path}`;
const distinctClients = uniqueOptions(DCAAS_PROJECTS.map(project => project.client));

/** Service copy stays on the server; the catalogue is the only client island. */
export function DcaasPage() {
  return <main className="esoko-home dcaas-page" id="dcaas-top">
    <section className="dcaas-hero" aria-labelledby="dcaas-title">
      <div className="dcaas-hero-copy">
        <p className="dcaas-kicker"><span aria-hidden="true" /> Data Collection as a Service (DCaaS)</p>
        <h1 id="dcaas-title">Data collection that reaches the people your programme is for.</h1>
        <p className="dcaas-lede">From a focused research study to a national household registry, Esoko brings trained field teams and Insyt technology together to collect, check and deliver useful data.</p>
        <div className="dcaas-hero-actions">
          <Link className="dcaas-button dcaas-button-primary" href="/#contact">Talk through your project <ArrowRight aria-hidden="true" size={18} /></Link>
          <Link className="dcaas-text-link" href="#approach">See how we work <ArrowDown aria-hidden="true" size={18} /></Link>
        </div>
        <div className="dcaas-hero-note">
          <span className="dcaas-note-icon"><UsersRound aria-hidden="true" size={20} /></span>
          <p><strong>People and technology, together.</strong><br />Built around the realities of field delivery.</p>
        </div>
      </div>
      <figure className="dcaas-hero-art">
        <Image src={asset('dcaas/hero.webp')} width={1440} height={714} priority sizes="(max-width: 760px) 100vw, 50vw" alt="Insyt service illustration showing a mobile data collection form, dashboards, integrations and analytics." />
        <figcaption>DCaaS service illustration supplied by Esoko.</figcaption>
      </figure>
    </section>
    <section className="dcaas-proof-strip" aria-label="Field delivery at a glance">
      <div className="dcaas-proof-intro"><span className="dcaas-proof-icon"><Compass size={24} aria-hidden="true" /></span><p>Made for the work beyond the office</p></div>
      <p><strong>Field teams</strong><span>Recruitment, training and supervision</span></p>
      <p><strong>Insyt technology</strong><span>Digital collection and programme tools</span></p>
      <p><strong>Practical hand-off</strong><span>Data prepared for the next decision</span></p>
    </section>
    <section className="dcaas-section dcaas-approach" id="approach">
      <div className="dcaas-section-heading">
        <h2>Choose the support your assignment needs.</h2>
        <p>Bring your own team, draw on ours, or put the technology and fieldwork together under one plan.</p>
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
        <Image src={asset('company-gallery/tablet-in-agricultural-input-shop.webp')} width={2400} height={1600} sizes="(max-width: 760px) 100vw, 35vw" alt="A tablet used for digital work inside an agricultural input shop." />
        <p className="dcaas-image-caption">Digital tools are part of the work, not the whole story.</p>
      </div>
      <div className="dcaas-service-list">
        {SERVICES.map(([title, description]) => <article className="dcaas-service-row" key={title}>
          <div><h3>{title}</h3><p>{description}</p></div>
        </article>)}
      </div>
    </section>
    <section className="dcaas-field-feature">
      <div className="dcaas-field-photo">
        <Image src={asset('company-gallery/feature-phone-weather-alert-example.webp')} width={590} height={1286} sizes="(max-width: 760px) 80vw, 35vw" alt="Example of a weather alert on a basic mobile phone." />
      </div>
      <div className="dcaas-field-copy">
        <h2>The field sets the terms.</h2>
        <p>Some assignments need offline collection. Others call for phone interviews, mapped locations, feedback channels or data that can move into an existing system. We shape the setup around the task and the people taking part.</p>
        <div className="dcaas-context-points"><p>Field and phone-based collection</p><p>Locally relevant engagement</p><p>Agreed formats for review and hand-off</p></div>
      </div>
    </section>
    <section className="dcaas-process dcaas-section">
      <div className="dcaas-section-heading dcaas-process-heading"><h2>Clear hand-offs at every stage.</h2><p>We agree the work with your team first, then keep the data moving through a process people can follow.</p></div>
      <ol className="dcaas-sequence">
        {FIELD_SEQUENCE.map(([title, description], index) => <li key={title}><span className="dcaas-sequence-number">{index + 1}</span><h3>{title}</h3><p>{description}</p></li>)}
      </ol>
    </section>
    <section className="dcaas-accountability">
      <div className="dcaas-accountability-mark"><ShieldCheck size={24} aria-hidden="true" /></div>
      <div><h2>Good fieldwork starts with respect.</h2></div>
      <p>Programme teams and communities should understand what information is being collected and why. Field plans can include sensitization, safeguarding protocols, supervised review and feedback routes shaped to the assignment.</p>
    </section>
    <section className="dcaas-client-section dcaas-section" id="clients">
      <div className="dcaas-section-heading"><h2>Different mandates. Real-world delivery.</h2><p>Esoko projects span government programmes, development organizations, research teams and private-sector assignments.</p></div>
      <div className="dcaas-client-marks" aria-label="Selected organizations and programmes">
        {APPROVED_CLIENT_MARKS.map(mark => <div className="dcaas-client-mark" key={mark.name}>
          <Image src={asset(`partners/${mark.src}`)} width={160} height={80} sizes="(max-width: 760px) 110px, 140px" alt="" />
          <span>{mark.name}</span>
        </div>)}
      </div>
      <div className="dcaas-all-clients"><h3>Clients and commissioning organizations</h3><ul>{distinctClients.map(client => <li key={client}>{client}</li>)}</ul></div>
    </section>
    <DcaasProjects />
    <section className="dcaas-cta">
      <div className="dcaas-cta-copy"><h2>Tell us who you need to reach, and what you need to learn.</h2><p>Share the population, area and timing. We can talk through a practical delivery model for your programme or study.</p></div>
      <Link className="dcaas-button" href="/#contact">Discuss your project <ArrowRight size={18} aria-hidden="true" /></Link>
    </section>
    <div className="dcaas-back-to-top"><Link className="dcaas-inline-link" href="#dcaas-top">Back to top</Link></div>
  </main>;
}
