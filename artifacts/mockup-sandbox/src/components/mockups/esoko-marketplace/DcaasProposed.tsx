import './_group.css';
import './_dcaas.css';
import { useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, ChevronDown, Compass, Database, MapPinned, Search, ShieldCheck, UsersRound } from 'lucide-react';
import { DCAAS_PROJECTS } from './_dcaas-projects';
import { APPROVED_CLIENT_MARKS, DELIVERY_MODELS, FIELD_SEQUENCE, SERVICES } from './_dcaas-content';

const imagePath = (name: string) => `/__mockup/images/dcaas/${name}`;

function unique(values: string[]) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

const distinctClients = unique(DCAAS_PROJECTS.map((project) => project.client));
const sectors = unique(DCAAS_PROJECTS.map((project) => project.sector));
const models = unique(DCAAS_PROJECTS.map((project) => project.model));
const countries = unique(DCAAS_PROJECTS.flatMap((project) => project.countries));
const services = unique(DCAAS_PROJECTS.flatMap((project) => project.services));

export function DcaasProposed() {
  const [query, setQuery] = useState('');
  const [sector, setSector] = useState('');
  const [model, setModel] = useState('');
  const [service, setService] = useState('');
  const [country, setCountry] = useState('');

  const activeFilters = Boolean(query.trim() || sector || model || service || country);
  const visibleProjects = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return DCAAS_PROJECTS.filter((project) => {
      const matchesText = !needle || [
        project.title, project.client, project.clientType, project.sector,
        project.countries.join(' '), project.summary, project.services.join(' '),
        project.model, project.highlights.map((highlight) => `${highlight.value} ${highlight.label}`).join(' '),
      ].join(' ').toLocaleLowerCase().includes(needle);
      return matchesText && (!sector || project.sector === sector)
        && (!model || project.model === model)
        && (!service || project.services.includes(service))
        && (!country || project.countries.includes(country));
    });
  }, [query, sector, model, service, country]);

  function resetFilters() {
    setQuery('');
    setSector('');
    setModel('');
    setService('');
    setCountry('');
  }

  return (
    <main className="marketplace-preview esoko-home dcaas-page">
      <a className="dcaas-skip" href="#main-content">Skip to content</a>
      <header className="dcaas-header">
        <a className="dcaas-wordmark" href="/" aria-label="Esoko home"><img src="/__mockup/images/esoko-approved/esoko-logo.png" alt="Esoko" /></a>
        <nav aria-label="Page navigation">
          <a href="#approach">How it works</a>
          <a href="#services">Services</a>
          <a href="#projects">Projects</a>
          <a className="dcaas-header-cta" href="/#contact">Discuss your programme</a>
        </nav>
      </header>

      <div id="main-content">
        <section className="dcaas-hero" aria-labelledby="dcaas-title">
          <div className="dcaas-hero-copy">
            <p className="dcaas-kicker"><span aria-hidden="true" /> Fieldwork, made workable</p>
            <h1 id="dcaas-title">Data collection that reaches the people your programme is for.</h1>
            <p className="dcaas-lede">From a focused research study to a national household registry, Esoko brings trained field teams and Insyt technology together to collect, check and deliver useful data.</p>
            <div className="dcaas-hero-actions">
              <a className="dcaas-button dcaas-button-primary" href="/#contact">Talk through your project <ArrowRight aria-hidden="true" size={18} /></a>
              <a className="dcaas-text-link" href="#approach">See how we work <ArrowDown aria-hidden="true" size={17} /></a>
            </div>
            <div className="dcaas-hero-note">
              <span className="dcaas-note-icon"><UsersRound aria-hidden="true" size={19} /></span>
              <p><strong>People and technology, together.</strong><br />Built around the realities of field delivery.</p>
            </div>
          </div>
          <figure className="dcaas-hero-art">
            <img src={imagePath('hero.webp')} alt="Illustration of field data collection connecting communities, mobile tools and a shared information system." />
            <figcaption>Field teams, digital tools and programme data—working as one.</figcaption>
          </figure>
        </section>

        <section className="dcaas-proof-strip" aria-label="Field delivery at a glance">
          <div className="dcaas-proof-intro">
            <span className="dcaas-proof-icon"><Compass size={21} aria-hidden="true" /></span>
            <p>Made for the work beyond the office</p>
          </div>
          <p><strong>Field teams</strong><span>Recruitment, training and supervision</span></p>
          <p><strong>Insyt technology</strong><span>Digital collection and programme tools</span></p>
          <p><strong>Practical hand-off</strong><span>Data prepared for the next decision</span></p>
        </section>

        <section className="dcaas-section dcaas-approach" id="approach">
          <div className="dcaas-section-heading">
            <p className="dcaas-kicker">A delivery partner, not just a tool</p>
            <h2>Choose the support your assignment needs.</h2>
            <p>Bring your own team, draw on ours, or put the technology and fieldwork together under one plan.</p>
          </div>
          <div className="dcaas-models">
            {DELIVERY_MODELS.map((item, index) => (
              <article className={`dcaas-model${index === 2 ? ' dcaas-model-featured' : ''}`} key={item.name}>
                <span className="dcaas-model-mark" aria-hidden="true">{index === 0 ? <Database /> : index === 1 ? <UsersRound /> : <MapPinned />}</span>
                <h3>{item.name}</h3>
                <p className="dcaas-model-fit">{item.fit}</p>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
          <a className="dcaas-inline-link" href="/products-services">Explore Insyt products and services <ArrowRight aria-hidden="true" size={17} /></a>
        </section>

        <section className="dcaas-service-section" id="services">
          <div className="dcaas-service-intro">
            <p className="dcaas-kicker">What we can take on</p>
            <h2>From a household interview to a market-wide picture.</h2>
            <p>Quantitative and qualitative work, designed around the questions, communities and decisions at stake.</p>
            <img src={imagePath('tablet-in-agricultural-input-shop.webp')} alt="A tablet used for digital work inside an agricultural input shop." loading="lazy" />
            <p className="dcaas-image-caption">Digital tools are part of the work, not the whole story.</p>
          </div>
          <div className="dcaas-service-list">
            {SERVICES.map(([title, description], index) => (
              <article className="dcaas-service-row" key={title}>
                <span className="dcaas-service-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <div><h3>{title}</h3><p>{description}</p></div>
              </article>
            ))}
          </div>
        </section>

        <section className="dcaas-field-feature">
          <div className="dcaas-field-photo">
            <img src={imagePath('feature-phone-weather-alert-example.webp')} alt="Example of a weather alert on a basic mobile phone." loading="lazy" />
          </div>
          <div className="dcaas-field-copy">
            <p className="dcaas-kicker">Tools that meet the context</p>
            <h2>The field sets the terms.</h2>
            <p>Some assignments need offline collection. Others call for phone interviews, mapped locations, feedback channels or data that can move into an existing system. We shape the setup around the task and the people taking part.</p>
            <div className="dcaas-context-points">
              <p><span aria-hidden="true">—</span> Field and phone-based collection</p>
              <p><span aria-hidden="true">—</span> Locally relevant engagement</p>
              <p><span aria-hidden="true">—</span> Agreed formats for review and hand-off</p>
            </div>
          </div>
        </section>

        <section className="dcaas-process dcaas-section">
          <div className="dcaas-section-heading dcaas-process-heading">
            <p className="dcaas-kicker">From brief to usable data</p>
            <h2>Clear hand-offs at every stage.</h2>
            <p>We agree the work with your team first, then keep the data moving through a process people can follow.</p>
          </div>
          <ol className="dcaas-sequence">
            {FIELD_SEQUENCE.map(([title, description], index) => (
              <li key={title}>
                <span className="dcaas-sequence-number">{index + 1}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="dcaas-accountability">
          <div className="dcaas-accountability-mark"><ShieldCheck size={25} aria-hidden="true" /></div>
          <div>
            <p className="dcaas-kicker">Care with every record</p>
            <h2>Good fieldwork starts with respect.</h2>
          </div>
          <p>Programme teams and communities should understand what information is being collected and why. Field plans can include sensitization, safeguarding protocols, supervised review and feedback routes shaped to the assignment.</p>
        </section>

        <section className="dcaas-client-section dcaas-section" id="clients">
          <div className="dcaas-section-heading">
            <p className="dcaas-kicker">A record of working together</p>
            <h2>Different mandates. Real-world delivery.</h2>
            <p>Esoko projects span government programmes, development organizations, research teams and private-sector assignments.</p>
          </div>
          <div className="dcaas-client-marks" aria-label="Selected organizations and programmes">
            {APPROVED_CLIENT_MARKS.map((mark) => (
              <div className="dcaas-client-mark" key={mark.name}>
                <img src={imagePath(mark.src)} alt="" loading="lazy" />
                <span>{mark.name}</span>
              </div>
            ))}
          </div>
          <div className="dcaas-all-clients">
            <h3>All {distinctClients.length} distinct clients and commissioning organizations</h3>
            <ul>{distinctClients.map((client) => <li key={client}>{client}</li>)}</ul>
          </div>
        </section>

        <section className="dcaas-projects-section" id="projects">
          <div className="dcaas-projects-heading">
            <div>
              <p className="dcaas-kicker">Project experience</p>
              <h2>Work delivered across countries and sectors.</h2>
              <p>Browse the full catalogue by project, client, service or location. Open a row for scope and available non-financial highlights.</p>
            </div>
            <div className="dcaas-projects-total"><strong>{DCAAS_PROJECTS.length}</strong><span>project references</span></div>
          </div>
          <div className="dcaas-filters" role="search" aria-label="Filter project references">
            <label className="dcaas-search-field">
              <span>Search all projects</span>
              <span className="dcaas-search-input"><Search size={18} aria-hidden="true" /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Client, country, project or keyword" /></span>
            </label>
            <label><span>Sector</span><select value={sector} onChange={(event) => setSector(event.target.value)}><option value="">All sectors</option>{sectors.map((value) => <option key={value}>{value}</option>)}</select></label>
            <label><span>Delivery model</span><select value={model} onChange={(event) => setModel(event.target.value)}><option value="">All models</option>{models.map((value) => <option key={value}>{value}</option>)}</select></label>
            <label><span>Service</span><select value={service} onChange={(event) => setService(event.target.value)}><option value="">All services</option>{services.map((value) => <option key={value}>{value}</option>)}</select></label>
            <label><span>Country</span><select value={country} onChange={(event) => setCountry(event.target.value)}><option value="">All countries</option>{countries.map((value) => <option key={value}>{value}</option>)}</select></label>
          </div>
          <div className="dcaas-results-line">
            <p aria-live="polite" aria-atomic="true">{activeFilters ? `${visibleProjects.length} of ${DCAAS_PROJECTS.length} projects shown` : `${DCAAS_PROJECTS.length} projects`}</p>
            {activeFilters && <button className="dcaas-reset" type="button" onClick={resetFilters}>Clear filters</button>}
          </div>
          {visibleProjects.length ? (
            <div className="dcaas-project-list">
              {visibleProjects.map((project) => (
                <details className="dcaas-project" key={project.slug}>
                  <summary>
                    <span className="dcaas-project-period">{project.years ?? 'Period not listed'}</span>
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
                      {project.highlights.length > 0 && (
                        <div className="dcaas-project-highlights"><dt>Selected scope highlights</dt><dd>{project.highlights.map((highlight) => <span key={`${highlight.value}-${highlight.label}`}><strong>{highlight.value}</strong> {highlight.label}</span>)}</dd></div>
                      )}
                    </dl>
                  </div>
                </details>
              ))}
            </div>
          ) : (
            <div className="dcaas-empty-state">
              <span className="dcaas-empty-icon"><Search size={23} aria-hidden="true" /></span>
              <h3>No projects match those filters.</h3>
              <p>Try a different word or remove a filter to see more project references.</p>
              <button className="dcaas-button dcaas-button-secondary" type="button" onClick={resetFilters}>Show all projects</button>
            </div>
          )}
        </section>

        <section className="dcaas-cta" id="contact">
          <div className="dcaas-cta-copy">
            <p className="dcaas-kicker">Start with the question</p>
            <h2>Tell us who you need to reach, and what you need to learn.</h2>
            <p>Share the population, area and timing. We can talk through a practical delivery model for your programme or study.</p>
          </div>
          <a className="dcaas-button dcaas-button-primary" href="/#contact">Discuss a proposal <ArrowRight aria-hidden="true" size={18} /></a>
        </section>
      </div>
      <footer className="dcaas-footer">
        <a className="dcaas-wordmark" href="/" aria-label="Esoko home"><img src="/__mockup/images/esoko-approved/esoko-logo.png" alt="Esoko" /></a>
        <p>Data collection for programmes, research and the people they serve.</p>
        <a href="#main-content">Back to top <ArrowDown size={16} aria-hidden="true" /></a>
      </footer>
    </main>
  );
}

export default DcaasProposed;
