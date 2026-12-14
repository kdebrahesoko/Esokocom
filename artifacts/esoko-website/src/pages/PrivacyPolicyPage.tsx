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
  { id: 'sharing', label: 'Who may receive information' },
  { id: 'cookies', label: 'Cookies and browser storage' },
  { id: 'retention', label: 'Storage and retention' },
  { id: 'rights', label: 'Your choices and requests' },
  { id: 'children', label: 'Children’s information' },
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
              Last updated: 14 December 2026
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
            careers application forms. It describes practices visible in the website and its connected
            application code. Some infrastructure and retention details depend on deployment settings
            and are identified below rather than assumed.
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
                  browser information, IP address, and access time, to operate and protect the site.
                </li>
              </ul>
              <p className="mt-3 text-muted-foreground">
                Please do not include sensitive information in a contact or demo message unless it is
                necessary for your request.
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
                  <strong className="text-foreground">Google Fonts and YouTube:</strong> the site loads
                  fonts from Google and embeds some videos. When those resources load, the providers
                  may receive connection and device information under their own privacy practices.
                  Video providers may also use cookies when an embedded video loads or plays.
                </li>
              </ul>
              <p className="mt-3 text-muted-foreground">
                Providers may process information in countries outside Ghana. The current website code
                does not include third-party advertising pixels or analytics tags.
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
                sign-in from working.
              </p>
            </section>

            <section id="retention" aria-labelledby="retention-heading" className="scroll-mt-8">
              <h2 id="retention-heading" className="font-heading text-xl font-semibold">
                Storage and retention
              </h2>
              <p className="mt-3 text-muted-foreground">
                Form submissions are stored in the website’s database. Uploaded CVs are stored
                separately in private object storage and are not intended to be publicly accessible.
                The current application does not define fixed retention periods for contact messages,
                demo requests, applications, or CVs. Contact{' '}
                <a className="underline decoration-border underline-offset-4 hover:decoration-foreground" href="mailto:info@esoko.com">
                  info@esoko.com
                </a>{' '}
                to ask about a specific record or request that it be reviewed for deletion. Esoko may
                need to retain information where required by law or to resolve a dispute.
              </p>
              <p className="mt-3 text-muted-foreground">
                Esoko uses access controls for staff areas and private CV retrieval. No online service
                can guarantee absolute security; please contact Esoko promptly if you believe
                information has been exposed.
              </p>
            </section>

            <section id="rights" aria-labelledby="rights-heading" className="scroll-mt-8">
              <h2 id="rights-heading" className="font-heading text-xl font-semibold">
                Your choices and requests
              </h2>
              <p className="mt-3 text-muted-foreground">
                You may contact Esoko to ask what personal information it holds about you, request a
                correction or deletion, or raise a concern about its use. We may ask for information
                needed to verify your identity and may retain information where the law requires it.
                Email{' '}
                <a className="underline decoration-border underline-offset-4 hover:decoration-foreground" href="mailto:info@esoko.com">
                  info@esoko.com
                </a>{' '}
                or use the <Link className="underline decoration-border underline-offset-4 hover:decoration-foreground" href="/#contact">contact form</Link>.
              </p>
            </section>

            <section id="children" aria-labelledby="children-heading" className="scroll-mt-8">
              <h2 id="children-heading" className="font-heading text-xl font-semibold">
                Children’s information
              </h2>
              <p className="mt-3 text-muted-foreground">
                This website is intended for people seeking information about Esoko’s services,
                programmes, or career opportunities; it is not designed for children. If you believe
                a child has submitted personal information through the website, contact us at{' '}
                <a className="underline decoration-border underline-offset-4 hover:decoration-foreground" href="mailto:info@esoko.com">
                  info@esoko.com
                </a>{' '}
                so we can review the request.
              </p>
            </section>

            <section id="changes" aria-labelledby="changes-heading" className="scroll-mt-8">
              <h2 id="changes-heading" className="font-heading text-xl font-semibold">
                Changes and contact
              </h2>
              <p className="mt-3 text-muted-foreground">
                Esoko may update this policy when website practices change. The latest revision date
                appears at the top of this page. Questions or privacy requests can be sent to{' '}
                <a className="underline decoration-border underline-offset-4 hover:decoration-foreground" href="mailto:info@esoko.com">
                  info@esoko.com
                </a>.
              </p>
              <address className="mt-4 not-italic text-muted-foreground">
                Esoko<br />
                11 Potato Avenue, East Legon<br />
                Accra, Ghana
              </address>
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
