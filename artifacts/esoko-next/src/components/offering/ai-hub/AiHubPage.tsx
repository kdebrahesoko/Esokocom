/*
 * Design plan (esoko-design tokens only: foreground ink, muted, border, primary green, brand orange as signal).
 * Memorable moment: the "field-to-person relay". Every idea is shown as the path a real request travels:
 * field signal -> proposed AI assist -> the person who decides. The middle step is dashed (unbuilt),
 * the person step is solid and green: the human is the endpoint, never the machine.
 * Critique of generic choices removed: no chatbot mock, no stats strip, no gradient "AI" glow,
 * no identical icon-card grid (solutions are grouped rows by audience), no all-caps eyebrows,
 * no fade-up reveals. Primary button uses primary green with primary-foreground (AA), orange is only a
 * small status/accent mark on non-text elements. Native <details> for FAQ. Server component.
 */
import Image from 'next/image';
import Link from '@/i18n/Link';
import { ExternalLink, UserRound } from 'lucide-react';
import { NEXT_BASE_PATH } from '@/lib/site-links';
import { AI_SOLUTIONS, AUDIENCES, ECLOUD_URL, FAQS, PRINCIPLES } from './ai-hub-content';
import './ai-hub.css';

export { AI_HUB_TITLE, AI_HUB_DESCRIPTION } from './ai-hub-content';

const asset = (path: string) => `${NEXT_BASE_PATH}/site-assets/${path}`;

export function AiHubPage() {
  return <main className="esoko-home aih" id="ai-hub-top">
    <section className="aih-hero" aria-labelledby="aih-title">
      <div className="aih-hero-copy">
        <p className="aih-status-line">Esoko AI Hub <span className="aih-dot" aria-hidden="true" /> Exploring</p>
        <h1 id="aih-title">AI ideas that start in the field and end with a person.</h1>
        <p className="aih-lede">Esoko reaches farmers on basic phones, in local languages, through field teams and call centres. We are exploring where AI could help that work, and we are looking for partners to test it carefully. These are proposed use cases, not confirmed live products.</p>
        <div className="aih-actions">
          <Link className="aih-btn aih-btn-primary" href="/#contact">Propose a pilot</Link>
          <Link className="aih-btn aih-btn-ghost" href="#ideas">See the ideas</Link>
        </div>
      </div>
      <figure className="aih-hero-photo">
        <Image
          src={asset('ai-hub/esoko-ai-hub-field-banner.webp')}
          width={1360}
          height={765}
          priority
          sizes="(max-width: 767px) 100vw, (max-width: 1199px) 44vw, 540px"
          alt="Esoko AI Hub concept showing farmers at work, a farmer speaking on a phone, and a support team in a call centre. The proposed use cases are not confirmed live products."
        />
      </figure>
    </section>

    <section className="aih-section aih-relay-intro" aria-labelledby="aih-relay-title">
      <h2 id="aih-relay-title">How to read each idea</h2>
      <ol className="aih-relay aih-relay-legend">
        <li className="aih-step-field"><strong>Field</strong><span>What arrives from a farmer, enumerator or caller.</span></li>
        <li className="aih-step-assist"><strong>Proposed assist</strong><span>What AI might draft, sort or flag. Dashed, because it is proposed, not confirmed.</span></li>
        <li className="aih-step-person"><strong>Person</strong><span>Who reviews and decides. Always the last step.</span></li>
      </ol>
    </section>

    <section className="aih-band" aria-labelledby="aih-advisor-title">
      <div className="aih-band-inner">
        <figure className="aih-figure">
          <Image src={asset('ai-hub/agronomic-advisor-farmer.webp')} width={1168} height={784} sizes="(max-width: 767px) 100vw, 40vw" alt="A farmer in a green field at sunrise, holding a tablet that shows a crop overview, with a drone in the distance." />
          <figcaption>Illustrative image, AI-generated. It shows an invented scene, not a screenshot of an Esoko product.</figcaption>
        </figure>
        <div>
          <h2 id="aih-advisor-title">An agronomic advisor that hands over to people</h2>
          <p>Farmers and extension agents ask the same practical questions again and again: when to plant, when to apply fertiliser, what a leaf problem might be. The advisor would answer from reviewed agronomy content, in the language and channel the farmer already uses, and pass anything unclear or high-risk to an agronomist.</p>
          <Link className="aih-inline" href="#agronomic-advisor">Read the agronomic advisor idea</Link>
        </div>
      </div>
    </section>

    <section className="aih-section" id="ideas" aria-labelledby="aih-ideas-title">
      <div className="aih-heading">
        <h2 id="aih-ideas-title">Ideas we are exploring</h2>
        <p>Grouped by who they would serve. Some ideas serve more than one group and appear where they fit first.</p>
      </div>
      {AUDIENCES.map(audience => {
        const items = AI_SOLUTIONS.filter(s => s.audiences[0] === audience.id);
        return <div className="aih-group" key={audience.id} aria-labelledby={`aih-g-${audience.id}`}>
          <div className="aih-group-head">
            <h3 id={`aih-g-${audience.id}`}>{audience.name}</h3>
            <p>{audience.summary}</p>
          </div>
          <ul className="aih-ideas">
            {items.map(s => <li key={s.id} id={s.id} className={`aih-idea${s.careful ? ' aih-idea-careful' : ''}`}>
              <div className="aih-idea-top">
                <h4>{s.name}</h4>
                <span className="aih-badge"><span className="aih-dot" aria-hidden="true" />Status: {s.status}</span>
              </div>
              <p>{s.description}</p>
              <ol className="aih-relay" aria-label={`Proposed workflow for ${s.name}`}>
                <li className="aih-step-field"><strong>Field</strong><span>{s.relay.field}</span></li>
                <li className="aih-step-assist"><strong>Proposed assist</strong><span>{s.relay.assist}</span></li>
                <li className="aih-step-person"><strong><UserRound size={16} aria-hidden="true" /> Person</strong><span>{s.relay.person}</span></li>
              </ol>
              <div className="aih-safe">
                <p className="aih-safe-title">Proposed pilot safeguards</p>
                <ul>{s.safeguards.map(g => <li key={g}>{g}</li>)}</ul>
              </div>
              <Link className="aih-ask" href="/#contact">Ask about {s.name.toLowerCase()}</Link>
            </li>)}
          </ul>
        </div>;
      })}
    </section>

    <section className="aih-band" aria-labelledby="aih-insyt-title">
      <div className="aih-band-inner">
        <figure className="aih-figure">
          <Image src={asset('ai-hub/insyt-field-operations.webp')} width={1200} height={827} sizes="(max-width: 767px) 100vw, 40vw" alt="Illustration of field teams using tablets for registration and survey work, with a processing dashboard on office screens." />
          <figcaption>Illustrative image, AI-generated. The processing times and percentages printed in it are not Esoko claims and have not been verified.</figcaption>
        </figure>
        <div>
          <h2 id="aih-insyt-title">Where the data starts</h2>
          <p>Many of these ideas begin with records that field teams already collect in Insyt: digital surveys, geolocated plots and beneficiary registrations, reviewed by supervisors. Any AI step would sit on top of that workflow and leave the final review with the people who run it.</p>
        </div>
      </div>
    </section>

    <section className="aih-band aih-band-flip" aria-labelledby="aih-ecosystem-title">
      <div className="aih-band-inner">
        <figure className="aih-figure">
          <Image src={asset('ai-hub/connected-field-ecosystem.webp')} width={1000} height={666} sizes="(max-width: 767px) 100vw, 40vw" alt="Concept illustration of a farm landscape with drones, a solar-powered data hub, soil sensors, field robots, a greenhouse and a community water tower." />
          <figcaption>Illustrative concept, AI-generated. It shows possible future infrastructure, not existing Esoko sites.</figcaption>
        </figure>
        <div>
          <h2 id="aih-ecosystem-title">A connected field, as a long-term picture</h2>
          <p>Sensing, mapping, training and digital advice could connect over time. This picture explores where AI might help those pieces work together. It is a concept only, not a plan with a timeline, a budget or a confirmed partner.</p>
        </div>
      </div>
    </section>

    <section className="aih-band" aria-labelledby="aih-why-title">
      <div className="aih-band-inner">
        <Image src={asset('company-gallery/tablet-in-agricultural-input-shop.webp')} width={2400} height={1600} sizes="(max-width: 767px) 100vw, 40vw" alt="A tablet used for digital work inside an agricultural input shop." />
        <div>
          <h2 id="aih-why-title">Why start from Esoko’s field work</h2>
          <p>These ideas build on what Esoko already does: market and advisory content, local-language voice and SMS, offline-capable field data collection, and teams who work in rural communities. AI would only be useful if it fits those channels and the people who run them.</p>
          <p className="aih-muted">Library photograph. It does not show an AI tool.</p>
          <Link className="aih-inline" href="/solutions/deployments/">See data collection as a service</Link>
        </div>
      </div>
    </section>

    <section className="aih-section" aria-labelledby="aih-principles-title">
      <div className="aih-heading">
        <h2 id="aih-principles-title">Design principles for any pilot</h2>
        <p>These are the safeguards we would propose to partners. They describe how we intend to work, not a certification or a guarantee.</p>
      </div>
      <dl className="aih-principles">
        {PRINCIPLES.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
      </dl>
    </section>

    <section className="aih-section aih-ecloud" aria-labelledby="aih-ecloud-title">
      <h2 id="aih-ecloud-title">Already an eCloud user?</h2>
      <p>eCloud’s public page is a management-dashboard sign-in. Sign-in is required. We have not verified any AI capability in eCloud; its sign-in page alone does not establish whether these ideas are available there.</p>
      <a className="aih-btn aih-btn-ghost" href={ECLOUD_URL} target="_blank" rel="noopener noreferrer" aria-label="Open eCloud sign-in (opens in a new tab)">
        Open eCloud sign-in <ExternalLink size={16} aria-hidden="true" />
      </a>
    </section>

    <section className="aih-section" aria-labelledby="aih-faq-title">
      <div className="aih-heading"><h2 id="aih-faq-title">Practical questions</h2></div>
      <div className="aih-faq">
        {FAQS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </div>
      <p className="aih-more">For Esoko’s wider writing on agriculture and data, <Link className="aih-inline" href="/resources/blog">read the Esoko blog</Link>.</p>
    </section>

    <section className="aih-cta" aria-labelledby="aih-cta-title">
      <div>
        <h2 id="aih-cta-title">Shape a pilot with us.</h2>
        <p>Donors, researchers, telcos, NGOs and government teams: tell us the people you serve and the problem you want to test. We will be honest about what is realistic.</p>
      </div>
      <div className="aih-actions">
        <Link className="aih-btn aih-btn-primary" href="/#contact">Contact Esoko</Link>
        <Link className="aih-btn aih-btn-ghost" href="/demo/">Book a demo of existing services</Link>
      </div>
    </section>
  </main>;
}
