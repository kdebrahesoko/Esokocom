import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'wouter';
import { Footer } from '@/components/Footer';
import { PRIVACY_META, PRIVACY_TITLE, PRIVACY_URL } from '@/lib/privacyPolicySeo';

function usePrivacyPolicySeo() {
  useEffect(() => {
    const titleElement = document.querySelector('title');
    const previousTitle = titleElement?.getAttribute('data-privacy-original') ?? document.title;
    document.title = PRIVACY_TITLE;

    const restore: Array<() => void> = [];
    PRIVACY_META.forEach(([attribute, key, value]) => {
      const selector = `meta[${attribute}="${key}"]`;
      let element = document.head.querySelector<HTMLMetaElement>(selector);
      const created = !element;
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }
      const previous = element.getAttribute('data-privacy-original') ?? element.getAttribute('content');
      element.setAttribute('content', value);
      const current = element;
      restore.push(() => {
        if (created || current.hasAttribute('data-privacy-created')) current.remove();
        else if (previous === null) current.removeAttribute('content');
        else current.setAttribute('content', previous);
        current.removeAttribute('data-privacy-original');
        current.removeAttribute('data-privacy-created');
      });
    });

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const createdCanonical = !canonical || canonical.hasAttribute('data-privacy-created');
    const previousCanonical =
      canonical?.getAttribute('data-privacy-original') ?? canonical?.href;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = PRIVACY_URL;
    restore.push(() => {
      if (createdCanonical) canonical?.remove();
      else if (canonical && previousCanonical) canonical.href = previousCanonical;
      canonical?.removeAttribute('data-privacy-original');
      canonical?.removeAttribute('data-privacy-created');
    });

    return () => {
      document.title = previousTitle;
      titleElement?.removeAttribute('data-privacy-original');
      restore.reverse().forEach((undo) => undo());
    };
  }, []);
}

const sections = [
  { id: 'information', label: 'Information we collect' },
  { id: 'use', label: 'How we use information' },
  { id: 'lawful-basis', label: 'Why we process information' },
  { id: 'sharing', label: 'Service providers and sharing' },
  { id: 'cookies', label: 'Cookies and browser storage' },
  { id: 'retention', label: 'Storage and retention' },
  { id: 'rights', label: 'Your privacy rights' },
  { id: 'security', label: 'Security' },
  { id: 'transfers', label: 'International transfers' },
  { id: 'children', label: 'Children’s information' },
  { id: 'external-links', label: 'External websites' },
  { id: 'automated-processing', label: 'Automated processing' },
  { id: 'changes', label: 'Changes and contact' },
];

export default function PrivacyPolicyPage() {
  usePrivacyPolicySeo();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-background">
        <div className="container mx-auto flex min-h-20 max-w-6xl items-center justify-between px-4 py-4 md:px-6">
          <Link href="/" className="inline-flex min-h-11 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <img
              src={`${import.meta.env.BASE_URL}esoko-logo.png`}
              alt="Esoko home"
              width={132}
              height={44}
              className="h-9 w-auto"
            />
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to home
          </Link>
        </div>
      </header>

      <main className="container mx-auto max-w-6xl px-4 py-10 md:px-6 md:py-16">
        <article className="mx-auto max-w-3xl">
          <header className="mb-8 border-b border-border pb-8">
            <p className="mb-3 text-sm font-semibold text-muted-foreground">Esoko · Ghana</p>
            <h1 className="font-heading text-3xl font-bold leading-tight md:text-4xl">
              Privacy Policy
            </h1>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              Effective date: 14 December 2026 · Last updated: 14 December 2026
            </p>
          </header>

          <aside
            aria-label="Legal review notice"
            className="mb-10 rounded-lg border border-secondary/60 bg-secondary/10 px-4 py-4 text-sm leading-6 text-foreground"
          >
            This notice explains the current website’s information practices. It is general information,
            not legal advice. Esoko should have it reviewed by qualified Ghanaian counsel before treating
            it as a final legal policy.
          </aside>

          <p className="mb-8 text-base leading-7 text-muted-foreground">
            This policy applies to the current Esoko public website and its contact, demo-request, and
            careers application forms, along with technical information needed to operate and protect
            the site. It does not cover separate Esoko products or services, public customer accounts,
            or payment checkout. Some infrastructure details depend on deployment settings and are
            identified below rather than assumed.
          </p>

          <nav aria-label="Privacy policy sections" className="mb-12 rounded-lg border border-border bg-muted/40 p-5 md:p-6">
            <h2 className="font-heading text-lg font-semibold">On this page</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="text-sm leading-6 text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-10 text-base leading-7">
            <section id="information" aria-labelledby="information-heading" className="scroll-mt-8">
              <h2 id="information-heading" className="font-heading text-xl font-semibold">
                Information we collect
              </h2>
              <p className="mt-3 text-muted-foreground">
                The information you provide depends on how you use the website:
              </p>
              <ul className="mt-3 list-disc space-y-2 pl-6 text-muted-foreground marker:text-foreground">
                <li>
                  <strong className="text-foreground">Contact messages:</strong> name, email address,
                  subject, and message.
                </li>
                <li>
                  <strong className="text-foreground">Demo requests:</strong> name, email address,
                  organization, country, and the use case you describe.
                </li>
                <li>
                  <strong className="text-foreground">Job applications:</strong> name, email address,
                  optional phone number, cover letter, answers to application questions, and any CV
                  you choose to upload.
                </li>
                <li>
                  <strong className="text-foreground">Technical information:</strong> the website’s
                  hosting and security systems may process connection and request details, such as
                  IP address, device and browser information, pages requested, access time, and
                  diagnostic or security logs, to operate and protect the site.
                </li>
              </ul>
              <p className="mt-3 text-muted-foreground">
                Please do not include sensitive information in a contact or demo message unless it is
                necessary for your request.
              </p>
              <p className="mt-3 text-muted-foreground">
                The current public website does not provide customer account registration or payment
                checkout. Separate Esoko applications or services may have their own privacy notices.
              </p>
            </section>

            <section id="use" aria-labelledby="use-heading" className="scroll-mt-8">
              <h2 id="use-heading" className="font-heading text-xl font-semibold">
                How we use information
              </h2>
              <p className="mt-3 text-muted-foreground">
                Esoko uses submitted information to respond to enquiries, prepare for requested product
                demonstrations, assess and manage job applications, operate and secure the website, and
                meet applicable legal obligations.
              </p>
              <ul className="mt-3 list-disc space-y-2 pl-6 text-muted-foreground marker:text-foreground">
                <li>To provide the information or follow-up you requested.</li>
                <li>To administer recruitment and communicate with applicants.</li>
                <li>To maintain the site, troubleshoot issues, and protect users and systems.</li>
                <li>To meet legal, regulatory, or contractual obligations that apply.</li>
              </ul>
            </section>

            <section id="lawful-basis" aria-labelledby="lawful-basis-heading" className="scroll-mt-8">
              <h2 id="lawful-basis-heading" className="font-heading text-xl font-semibold">
                Why we process information
              </h2>
              <p className="mt-3 text-muted-foreground">
                Depending on the request and applicable law, Esoko may process information because
                it is needed to respond to you or take steps you request, to pursue legitimate
                operational and security interests, with your consent where required, or to meet a
                legal obligation. Where processing relies on consent, you may withdraw it subject to
                applicable law.
              </p>
            </section>

            <section id="sharing" aria-labelledby="sharing-heading" className="scroll-mt-8">
              <h2 id="sharing-heading" className="font-heading text-xl font-semibold">
                Who may receive information
              </h2>
              <p className="mt-3 text-muted-foreground">
                Information is available to Esoko staff who need it for the purposes above. Job
                applications and CVs are restricted to authorized staff handling recruitment. Esoko
                also relies on service providers to operate the site and its forms:
              </p>
              <ul className="mt-3 list-disc space-y-2 pl-6 text-muted-foreground marker:text-foreground">
                <li>
                  <strong className="text-foreground">Replit:</strong> provides the website’s hosting
                  and platform infrastructure.
                </li>
                <li>
                  <strong className="text-foreground">Database and file-storage providers:</strong>{' '}
                  contact, demo, and application records are handled by the database configured for
                  the site. CVs are kept in private object storage. The application supports different
                  storage providers by deployment, so the provider can differ between environments.
                  Contact Esoko to confirm which provider applies to a specific request.
                </li>
                <li>
                  <strong className="text-foreground">Google and YouTube:</strong> the site loads
                  Google Fonts and embeds some YouTube videos. When those resources load or you
                  interact with them, the providers may receive connection and device information
                  under their own privacy practices. YouTube may use its own cookies or similar
                  technologies.
                </li>
              </ul>
              <p className="mt-3 text-muted-foreground">
                Providers may process information in countries outside Ghana. The current website code
                does not include third-party advertising pixels or analytics tags. Esoko does not
                sell personal information. Providers may process information only as needed to
                provide their services or as otherwise permitted by law.
              </p>
            </section>

            <section id="cookies" aria-labelledby="cookies-heading" className="scroll-mt-8">
              <h2 id="cookies-heading" className="font-heading text-xl font-semibold">
                Cookies and browser storage
              </h2>
              <p className="mt-3 text-muted-foreground">
                The public website does not currently add advertising or analytics cookies. Staff
                sign-in uses essential session cookies on protected administration pages. The site may
                also use temporary browser storage to remember interface preferences, such as dismissing
                a floating prompt for the current browser session. Blocking cookies may prevent staff
                sign-in from working. Embedded third-party content may use its own browser
                technologies. Where consent is required for non-essential technologies, Esoko will
                provide appropriate notice and request consent.
              </p>
            </section>

            <section id="retention" aria-labelledby="retention-heading" className="scroll-mt-8">
              <h2 id="retention-heading" className="font-heading text-xl font-semibold">
                Storage and retention
              </h2>
              <p className="mt-3 text-muted-foreground">
                Form submissions are stored in the website’s database. Uploaded CVs are stored
                separately in private object storage and are not intended to be publicly accessible.
                Esoko keeps information only for as long as reasonably necessary for the purpose it
                was collected, to provide the relevant services, and to meet legal or regulatory
                obligations. Retention periods may vary by information type and purpose; the current
                application does not define fixed periods for contact messages, demo requests,
                applications, or CVs. When information is no longer required, Esoko will take
                appropriate steps to delete or anonymise it, subject to lawful retention requirements.
                Contact{' '}
                <a className="underline decoration-border underline-offset-4 hover:decoration-foreground" href="mailto:info@esoko.com">
                  info@esoko.com
                </a>{' '}
                with a privacy request about a specific record.
              </p>
            </section>

            <section id="rights" aria-labelledby="rights-heading" className="scroll-mt-8">
              <h2 id="rights-heading" className="font-heading text-xl font-semibold">
                Your choices and requests
              </h2>
              <p className="mt-3 text-muted-foreground">
                Subject to applicable law, you may have the right to:
              </p>
              <ul className="mt-3 list-disc space-y-2 pl-6 text-muted-foreground marker:text-foreground">
                <li>Request access to personal information Esoko holds about you.</li>
                <li>Ask for inaccurate or incomplete information to be corrected.</li>
                <li>Request deletion or restriction of processing where legally permitted.</li>
                <li>Object to certain processing or withdraw consent where consent applies.</li>
                <li>Request a transferable copy of certain information where applicable.</li>
              </ul>
              <p className="mt-3 text-muted-foreground">
                Some requests may be limited by legal exceptions or retention obligations. Esoko may
                request reasonable information to verify your identity. To make a request, email{' '}
                <a className="underline decoration-border underline-offset-4 hover:decoration-foreground" href="mailto:info@esoko.com">
                  info@esoko.com
                </a>{' '}
                with the subject “Privacy Request” or use the{' '}
                <Link className="underline decoration-border underline-offset-4 hover:decoration-foreground" href="/#contact">
                  contact form
                </Link>.
              </p>
            </section>

            <section id="security" aria-labelledby="security-heading" className="scroll-mt-8">
              <h2 id="security-heading" className="font-heading text-xl font-semibold">
                Security
              </h2>
              <p className="mt-3 text-muted-foreground">
                Esoko takes reasonable technical and organisational measures to protect personal
                information. These include access controls, session safeguards, and limiting access
                to recruitment information to authorised personnel. Security measures may include
                encryption and monitoring where supported by the relevant service.
              </p>
              <p className="mt-3 text-muted-foreground">
                No website or storage system can be guaranteed completely secure. If a personal-data
                breach occurs, Esoko will investigate and take action, including notifications
                required by applicable law.
              </p>
            </section>

            <section id="transfers" aria-labelledby="transfers-heading" className="scroll-mt-8">
              <h2 id="transfers-heading" className="font-heading text-xl font-semibold">
                International transfers
              </h2>
              <p className="mt-3 text-muted-foreground">
                Some service providers may process information outside Ghana. The exact location can
                depend on the provider and deployment. Where personal information is transferred
                internationally, Esoko aims to use appropriate safeguards required by applicable
                data-protection law.
              </p>
            </section>

            <section id="children" aria-labelledby="children-heading" className="scroll-mt-8">
              <h2 id="children-heading" className="font-heading text-xl font-semibold">
                Children’s information
              </h2>
              <p className="mt-3 text-muted-foreground">
                This website is not intended to collect children’s personal information without
                appropriate legal authority and safeguards. If information relating to a child is
                submitted, Esoko will assess it under applicable law, including whether a parent or
                guardian should be involved. If you believe a child has submitted information, contact{' '}
                <a className="underline decoration-border underline-offset-4 hover:decoration-foreground" href="mailto:info@esoko.com">
                  info@esoko.com
                </a>{' '}
                so Esoko can review the request. This notice does not set a separate minimum age.
              </p>
            </section>

            <section id="external-links" aria-labelledby="external-links-heading" className="scroll-mt-8">
              <h2 id="external-links-heading" className="font-heading text-xl font-semibold">
                External websites and services
              </h2>
              <p className="mt-3 text-muted-foreground">
                The website may link to third-party sites or embed third-party content. When you
                follow an external link, that service’s own privacy policy and practices apply.
                Esoko is not responsible for sites it does not operate; review their privacy
                information before sharing personal data.
              </p>
              <ul className="mt-3 list-disc space-y-2 pl-6 text-muted-foreground marker:text-foreground">
                <li>
                  <a className="underline decoration-border underline-offset-4 hover:decoration-foreground" href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
                    Google Privacy Policy
                  </a>
                </li>
                <li>
                  <a className="underline decoration-border underline-offset-4 hover:decoration-foreground" href="https://www.youtube.com/howyoutubeworks/our-commitments/protecting-user-data/" target="_blank" rel="noopener noreferrer">
                    YouTube privacy information
                  </a>
                </li>
              </ul>
            </section>

            <section id="automated-processing" aria-labelledby="automated-processing-heading" className="scroll-mt-8">
              <h2 id="automated-processing-heading" className="font-heading text-xl font-semibold">
                Automated processing
              </h2>
              <p className="mt-3 text-muted-foreground">
                This policy does not state that Esoko makes decisions about individuals solely
                through automated processing. If Esoko introduces automated decisions or profiling
                that affects people’s rights or interests, it will assess its obligations and provide
                any information and safeguards required by law.
              </p>
            </section>

            <section id="changes" aria-labelledby="changes-heading" className="scroll-mt-8">
              <h2 id="changes-heading" className="font-heading text-xl font-semibold">
                Changes and contact
              </h2>
              <p className="mt-3 text-muted-foreground">
                Esoko may update this policy when website practices change. The latest revision date
                appears at the top of this page. Where changes are material, Esoko may provide notice
                through the website or another appropriate channel. Questions or privacy requests can
                be sent to{' '}
                <a className="underline decoration-border underline-offset-4 hover:decoration-foreground" href="mailto:info@esoko.com">
                  info@esoko.com
                </a>.
              </p>
              <p className="mt-3 text-muted-foreground">
                Esoko aims to handle personal information in accordance with applicable data-protection
                laws, including Ghana’s Data Protection Act, 2012 (Act 843), where applicable.
              </p>
              <address className="mt-4 not-italic text-muted-foreground">
                Esoko<br />
                11 Potato Avenue, East Legon<br />
                Accra, Ghana
              </address>
              <p className="mt-3 text-sm text-muted-foreground">
                For privacy requests, use the subject line “Privacy Request”.
              </p>
            </section>
          </div>

          <p className="mt-12 border-t border-border pt-6 text-sm leading-6 text-muted-foreground">
            This notice does not replace any privacy terms that may apply to Esoko products,
            applications, or programme services outside this website.
          </p>
        </article>
      </main>

      <Footer />
    </div>
  );
}
