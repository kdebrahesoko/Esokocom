'use client';

import { SiteLink as Link } from '@/components/site/SiteLink';
import { SocialLinks } from '@/components/site/SocialLinks';
import { ISSUE_REPORTING_URL } from '@/lib/site-config';
import { IS_PREVIEW_NOINDEX, NEXT_BASE_PATH } from '@/lib/site-links';
import './footer-refresh.css';

/*
 * Adapted from the existing site's Footer. The source generated paths such as
 * "/company/leadership" or "/legal/privacy-policy" that do not exist, and social
 * icons pointing to "#". Those placeholders are replaced with the approved
 * profiles in the shared site config. Only real route links are kept:
 * migrated routes resolve through siteHref, others stay on the existing site.
 */
interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

const FOOTER_LINKS: Record<string, FooterLink[]> = {
  Products: [
    { label: 'Insyt', href: '/solutions/insyt' },
    { label: 'Survey', href: '/solutions/survey' },
    { label: 'Messaging', href: '/solutions/messaging' },
    { label: 'Marketplace', href: '/solutions/marketplace' },
    { label: 'Data collection (DCaaS)', href: '/solutions/deployments' },
    { label: 'Esoko AI Hub', href: '/solutions/ai-hub' },
    { label: 'Content', href: '/solutions/content' },
    { label: 'AI', href: '/solutions/ai-analytics' },
  ],
  Company: [
    { label: 'About', href: '/company' },
    { label: 'Leadership', href: '/company#team' },
    { label: 'Careers', href: '/careers' },
    { label: 'News', href: '/resources/blog' },
    { label: 'Events', href: '/resources/events' },
    { label: 'Staff Login', href: '/admin/login' },
  ],
  Resources: [
    { label: 'Learn', href: '/resources/learn' },
    { label: 'Blog', href: '/resources/blog' },
    { label: 'Customer Stories', href: '/resources/customer-stories' },
    { label: 'Reports', href: '/resources/reports' },
    { label: 'Webinars', href: '/resources/webinars' },
    { label: 'Weather', href: '/weather' },
    { label: 'All Resources', href: '/resources' },
  ],
  Explore: [
    { label: 'Products & Services', href: '/products-services' },
    { label: 'Sectors', href: '/sectors' },
    { label: 'Pricing', href: '/pricing' },
  ],
  Support: [
    { label: 'Contact', href: '/#contact' },
    { label: 'Support Ticket', href: ISSUE_REPORTING_URL, external: true },
  ],
};

export function Footer() {
  return (
    <footer className="esoko-orange-footer">
      <div className="esoko-footer-inner">

        <div className="esoko-footer-top">
          <div className="max-w-sm text-center md:text-left">
            <Link href="/" className="esoko-footer-logo" aria-label="Esoko home">
              <img
                src={`${NEXT_BASE_PATH}/site-assets/esoko-logo.png`}
                alt="Esoko"
                width={132}
                height={44}
              />
            </Link>
            <p className="esoko-footer-tagline">
              Empowering Farmers. Transforming Agriculture. Restoring Earth.
            </p>
          </div>
          <div className="esoko-social-footer">
            <p className="esoko-social-footer-title">Follow Esoko</p>
            <SocialLinks compact />
          </div>
        </div>

        <nav aria-label="Footer" className="esoko-footer-columns">
          {Object.entries(FOOTER_LINKS).map(([category, links]) => (
            <div key={category}>
              <h2>{category}</h2>
              <ul>
                {links.map(link => (
                  <li key={link.label}>
                    {link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${link.label} (opens in a new tab)`}
                        className="esoko-footer-link"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="esoko-footer-link"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {IS_PREVIEW_NOINDEX && (
          <p className="esoko-footer-disclosure">
            Migration preview · noindex. Public content is available here.
            Contact, demo requests and applications stay here. Staff login and admin open the existing website.
            {' '}The linked privacy notice covers the existing website only, not this Next.js preview.{' '}
            <Link href="/legal/privacy-policy" className="esoko-footer-disclosure-link">
              Read the existing website’s Privacy Policy
            </Link>
          </p>
        )}
        <div className="esoko-footer-bottom">
          <p>© 2025 Esoko. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Accra, Ghana</p>
        </div>

      </div>
    </footer>
  );
}
