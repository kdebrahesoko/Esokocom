import { CurrentSiteLink as Link } from "./_CurrentSiteLink";
import { SocialLinks } from "./_SocialLinks";

/*
 * Copied from artifacts/esoko-next/src/components/site/Footer.tsx.
 * Only the SiteLink and SocialLinks imports are local sandbox boundaries and
 * the logo source points to the copied public asset. The source's logo filter
 * is replaced with a neutral backing so the official artwork is not recolored.
 */
const FOOTER_LINKS: Record<string, { label: string; href: string }[]> = {
  Products: [
    { label: "Insyt", href: "/solutions/insyt" },
    { label: "Survey", href: "/solutions/survey" },
    { label: "Messaging", href: "/solutions/messaging" },
    { label: "Marketplace", href: "/solutions/marketplace" },
    { label: "Deployments", href: "/solutions/deployments" },
    { label: "Content", href: "/solutions/content" },
    { label: "AI", href: "/solutions/ai-analytics" },
  ],
  Company: [
    { label: "About", href: "/company" },
    { label: "Leadership", href: "/company#team" },
    { label: "Careers", href: "/careers" },
    { label: "News", href: "/resources/blog" },
    { label: "Events", href: "/resources/events" },
    { label: "Staff Login", href: "/admin/login" },
  ],
  Resources: [
    { label: "Blog", href: "/resources/blog" },
    { label: "Customer Stories", href: "/resources/customer-stories" },
    { label: "Reports", href: "/resources/reports" },
    { label: "Webinars", href: "/resources/webinars" },
    { label: "All Resources", href: "/resources" },
  ],
  Explore: [
    { label: "Products & Services", href: "/products-services" },
    { label: "Sectors", href: "/sectors" },
    { label: "Pricing", href: "/pricing" },
  ],
  Support: [{ label: "Contact", href: "/#contact" }],
};

export function CurrentFooter() {
  return (
    <footer className="stream-current-footer bg-[#1F2937] pt-20 pb-10 text-white/80">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row justify-between items-center md:items-start gap-8 mb-16 border-b border-white/10 pb-12">
          <div className="max-w-sm text-center md:text-left">
            <Link
              href="/"
              className="inline-flex items-center justify-center mb-4 rounded bg-white px-2 py-1"
              aria-label="Esoko home"
            >
              <img
                src="/__mockup/images/esoko-home-streamline/esoko-logo.png"
                alt="Esoko"
                style={{ height: "28px", width: "auto", display: "block" }}
              />
            </Link>
            <p className="text-white/60 font-medium">
              Empowering Farmers. Transforming Agriculture. Restoring Earth.
            </p>
          </div>
          <div className="esoko-social-footer">
            <p className="esoko-social-footer-title">Follow Esoko</p>
            <SocialLinks compact />
          </div>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 mb-16">
          {Object.entries(FOOTER_LINKS).map(([category, links]) => (
            <div key={category}>
              <h2 className="font-heading font-bold text-white mb-4 text-base">{category}</h2>
              <ul className="space-y-3">
                {links.map(link => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-white/60 hover:text-white transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <p className="text-sm text-white/60 mb-6">
          Migration preview · noindex. Public content is available here.
          Contact, demo requests and applications stay here. Staff login and admin open the existing website.
        </p>
        <div className="flex flex-col sm:flex-row justify-between items-center pt-8 border-t border-white/10 text-sm text-white/40">
          <p>© 2025 Esoko. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Accra, Ghana</p>
        </div>
      </div>
    </footer>
  );
}
