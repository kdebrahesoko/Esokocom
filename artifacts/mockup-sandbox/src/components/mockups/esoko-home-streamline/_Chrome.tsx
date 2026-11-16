import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown, Lock, Menu, X } from "lucide-react";
import { SocialBrandIcon } from "./_SocialBrandIcon";

const ASSETS = "/__mockup/images/esoko-home-streamline";

type LinkItem = { label: string; href?: string; desc?: string; external?: boolean; disabled?: boolean };
type NavColumn = { heading: string; links: LinkItem[] };
type NavGroup = { label: string; columns: NavColumn[] };

const navGroups: NavGroup[] = [
  {
    label: "Company",
    columns: [
      { heading: "About Esoko", links: [
        { label: "About Esoko", desc: "Our story since 2008", href: "/esoko-next/company/" },
        { label: "Our Mission", desc: "The purpose behind our work", href: "/esoko-next/company/#mission" },
        { label: "Company Overview", desc: "Who we are and what we do", href: "/esoko-next/company/#overview" },
        { label: "Our Impact", desc: "The communities we serve", href: "/esoko-next/company/#impact" },
        { label: "Gallery", desc: "Field work, people, and technology", href: "/esoko-next/company/#gallery" },
      ] },
      { heading: "People & Leadership", links: [
        { label: "Our Leadership", desc: "Executive team and board", href: "/esoko-next/company/#team" },
        { label: "Careers", desc: "Join our team", href: "/esoko-next/careers/" },
      ] },
      { heading: "Trust & Partners", links: [
        { label: "Partners & Certifications", desc: "Organisations we work alongside", href: "/esoko-next/company/#partners" },
        { label: "Market Opportunity", desc: "Research and opportunity insights", href: "/esoko-next/resources/research/" },
        { label: "Contact Us", desc: "Start a conversation with Esoko", href: "/esoko-next/#contact" },
      ] },
    ],
  },
  {
    label: "Sectors",
    columns: [
      { heading: "Public Sector", links: [
        { label: "Agriculture", desc: "Smallholder & commercial farmers", href: "/esoko-next/sectors/agriculture/" },
        { label: "Government", desc: "National programme management", href: "/esoko-next/sectors/government/" },
        { label: "NGOs & Development", desc: "Beneficiary management & M&E", href: "/esoko-next/sectors/ngos-development/" },
        { label: "Education", desc: "Agricultural training & extension", href: "/esoko-next/sectors/education/" },
      ] },
      { heading: "Private Sector", links: [
        { label: "Sustainability", desc: "Carbon & climate-smart farming", href: "/esoko-next/sectors/sustainability/" },
        { label: "Financial Inclusion", desc: "Digital credit & insurance", href: "/esoko-next/sectors/financial-inclusion/" },
        { label: "Renewable Energy", desc: "Solar adoption tracking", href: "/esoko-next/sectors/renewable-energy/" },
        { label: "Supply Chain", desc: "Farm-to-market traceability", href: "/esoko-next/sectors/supply-chain/" },
      ] },
    ],
  },
  {
    label: "Products & Services",
    columns: [
      { heading: "Esoko Platform Ecosystem", links: [
        { label: "Insyt & Survey", desc: "Field Operations & AI-powered Data Collection", href: "https://insyt-survey.esoko.com/", external: true },
        { label: "Push Messaging", desc: "Reach Millions Instantly", href: "https://push.esoko.com/", external: true },
        { label: "E Content", desc: "Agricultural Advisory", href: "https://content-web.esoko.com/", external: true },
      ] },
      { heading: "Services", links: [
        { label: "Deployments", desc: "Coordinate Field Agents at Scale", href: "/esoko-next/solutions/deployments/" },
        { label: "Software Development", desc: "Custom AgTech Solutions", href: "/esoko-next/products-services/#software-dev" },
        { label: "Messaging Services", desc: "Managed Push Campaigns", href: "/esoko-next/solutions/messaging/" },
        { label: "Content Services", desc: "Editorial & Advisory Delivery", href: "/esoko-next/solutions/content/" },
      ] },
      { heading: "Also explore", links: [
        { label: "Marketplace", desc: "Connect Farmers to Buyers", href: "/esoko-next/solutions/marketplace/" },
        { label: "Products & Services", desc: "Explore the full offering", href: "/esoko-next/products-services/" },
      ] },
    ],
  },
  {
    label: "Resources",
    columns: [
      { heading: "Explore", links: [
        { label: "Blog", desc: "Insights on African agriculture", href: "/esoko-next/resources/blog/" },
        { label: "Webinars", desc: "Live and on-demand sessions", href: "/esoko-next/resources/webinars/" },
        { label: "Events", desc: "Summits and field days", href: "/esoko-next/resources/events/" },
        { label: "Podcasts", desc: "Conversations with innovators", href: "/esoko-next/resources/podcasts/" },
        { label: "Customer Stories", desc: "Transformation case studies", href: "/esoko-next/resources/customer-stories/" },
      ] },
      { heading: "Learn", links: [
        { label: "Guides", desc: "Practical how-to guides", href: "/esoko-next/resources/guides/" },
        { label: "Reports", desc: "Data-driven analysis & publications", href: "/esoko-next/resources/reports/" },
        { label: "Research", desc: "Academic & applied research", href: "/esoko-next/resources/research/" },
        { label: "Documentation", desc: "Report an issue", href: "https://issues.esoko.com/", external: true },
        { label: "Developer Hub", desc: "APIs, SDKs and sandbox", disabled: true },
      ] },
      { heading: "For Esoko staff", links: [
        { label: "Content administration", desc: "Open staff login", href: "/admin/login" },
        { label: "All resources", desc: "Browse Esoko publications", href: "/esoko-next/resources/" },
      ] },
    ],
  },
];

const footerLinks: Record<string, LinkItem[]> = {
  Products: [
    { label: "Insyt", href: "/esoko-next/solutions/insyt/" },
    { label: "Survey", href: "/esoko-next/solutions/survey/" },
    { label: "Messaging", href: "/esoko-next/solutions/messaging/" },
    { label: "Marketplace", href: "/esoko-next/solutions/marketplace/" },
    { label: "Deployments", href: "/esoko-next/solutions/deployments/" },
    { label: "Content", href: "/esoko-next/solutions/content/" },
    { label: "AI", href: "/esoko-next/solutions/ai-analytics/" },
  ],
  Company: [
    { label: "About", href: "/esoko-next/company/" },
    { label: "Leadership", href: "/esoko-next/company/#team" },
    { label: "Careers", href: "/esoko-next/careers/" },
    { label: "News", href: "/esoko-next/resources/blog/" },
    { label: "Events", href: "/esoko-next/resources/events/" },
    { label: "Staff Login", href: "/admin/login" },
  ],
  Resources: [
    { label: "Blog", href: "/esoko-next/resources/blog/" },
    { label: "Customer Stories", href: "/esoko-next/resources/customer-stories/" },
    { label: "Reports", href: "/esoko-next/resources/reports/" },
    { label: "Webinars", href: "/esoko-next/resources/webinars/" },
    { label: "All Resources", href: "/esoko-next/resources/" },
  ],
  Explore: [
    { label: "Products & Services", href: "/esoko-next/products-services/" },
    { label: "Sectors", href: "/esoko-next/sectors/" },
    { label: "Pricing", href: "/esoko-next/pricing/" },
  ],
  Support: [{ label: "Contact", href: "/esoko-next/#contact" }],
};

const socials = [
  { name: "Facebook", href: "https://www.facebook.com/EsokoNews" },
  { name: "Instagram", href: "https://www.instagram.com/esoko_news" },
  { name: "LinkedIn", href: "https://www.linkedin.com/company/1402657" },
  { name: "X", href: "https://x.com/Esoko" },
  { name: "YouTube", href: "https://www.youtube.com/user/esokonetworks" },
] as const;

function SmartAnchor({ item, className, children, onClick }: { item: LinkItem; className: string; children: ReactNode; onClick?: () => void }) {
  if (!item.href || item.disabled) {
    return <span className={className} aria-disabled="true">{children}<span className="stream-menu-desc">Coming soon</span></span>;
  }
  return (
    <a
      className={className}
      href={item.href}
      target={item.external ? "_blank" : undefined}
      rel={item.external ? "noopener noreferrer" : undefined}
      onClick={onClick}
    >
      {children}
    </a>
  );
}

export function StreamNavbar({ current = false }: { current?: boolean }) {
  const [active, setActive] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActive(null);
        setMobileOpen(false);
        setMobileSection(null);
        lastTrigger.current?.focus();
      }
    };
    const onOutsideClick = (event: MouseEvent) => {
      if (!navRef.current?.contains(event.target as Node)) {
        setActive(null);
        setMobileOpen(false);
        setMobileSection(null);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onOutsideClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onOutsideClick);
    };
  }, []);

  return (
    <nav className="stream-nav" aria-label="Main" ref={navRef}>
      <div className="stream-nav-inner">
        <a href="/esoko-next/" className="stream-brand" aria-label="Esoko home">
          <img src={`${ASSETS}/esoko-logo.png`} alt="Esoko" />
        </a>
        <div className="stream-nav-desktop">
          {navGroups.map(group => (
            <div className="stream-nav-item" key={group.label}>
              <button
                type="button"
                className="stream-nav-trigger"
                aria-expanded={active === group.label}
                aria-controls={`stream-menu-${group.label.toLowerCase().replaceAll(" ", "-").replace("&", "and")}`}
                onClick={event => {
                  lastTrigger.current = event.currentTarget;
                  setActive(active === group.label ? null : group.label);
                }}
                onBlur={event => {
                  if (!event.currentTarget.parentElement?.contains(event.relatedTarget as Node | null)) setActive(null);
                }}
              >
                {group.label}<ChevronDown aria-hidden="true" className="stream-chevron" />
              </button>
              {active === group.label && (
                <div className="stream-menu" id={`stream-menu-${group.label.toLowerCase().replaceAll(" ", "-").replace("&", "and")}`}>
                  <div className="stream-menu-grid">
                    {group.columns.map(column => (
                      <div className="stream-menu-column" key={column.heading}>
                        <h3>{column.heading}</h3>
                        {column.links.map(item => (
                          <SmartAnchor key={item.label} item={item} className="stream-menu-link" onClick={() => setActive(null)}>
                            {item.label}<span className="stream-menu-desc">{item.desc}</span>
                          </SmartAnchor>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
          {current && <a className="stream-nav-link" href="/esoko-next/pricing/">Pricing</a>}
        </div>
        <div className="stream-nav-cta">
          <a className="stream-button stream-button--orange" href="https://insyt-survey.esoko.com/" target="_blank" rel="noreferrer">Get Started</a>
          <div className="stream-nav-item">
            <button
              type="button"
              className="stream-login-trigger"
              aria-label="Staff login"
              aria-expanded={active === "Login"}
              aria-controls="stream-login-menu"
              onClick={event => {
                lastTrigger.current = event.currentTarget;
                setActive(active === "Login" ? null : "Login");
              }}
            >
              <Lock aria-hidden="true" size={14} />Login<ChevronDown aria-hidden="true" className="stream-chevron" />
            </button>
            {active === "Login" && (
              <div className="stream-login-menu" id="stream-login-menu">
                <a href="/admin/login?role=hr" onClick={() => setActive(null)}>HR Login</a>
                <a href="/admin/login?role=content" onClick={() => setActive(null)}>Content Login</a>
              </div>
            )}
          </div>
          <a className="stream-button stream-button--orange" href="/esoko-next/demo/">Book a Demo</a>
        </div>
        <button
          type="button"
          className="stream-mobile-toggle"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="stream-mobile-menu"
          onClick={event => {
            lastTrigger.current = event.currentTarget;
            setMobileOpen(value => !value);
            setMobileSection(null);
          }}
        >
          {mobileOpen ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}
        </button>
      </div>
      {mobileOpen && (
        <div className="stream-mobile-menu" id="stream-mobile-menu">
          {navGroups.map(group => (
            <div className="stream-mobile-section" key={group.label}>
              <button
                type="button"
                aria-expanded={mobileSection === group.label}
                onClick={() => setMobileSection(mobileSection === group.label ? null : group.label)}
              >
                {group.label}<ChevronDown aria-hidden="true" className="stream-chevron" />
              </button>
              {mobileSection === group.label && (
                <div className="stream-mobile-children">
                  {group.columns.flatMap(column => column.links).map(item => (
                    <SmartAnchor
                      key={`${group.label}-${item.label}`}
                      item={item}
                      className=""
                      onClick={() => { setMobileOpen(false); setMobileSection(null); }}
                    >
                      {item.label}
                    </SmartAnchor>
                  ))}
                </div>
              )}
            </div>
          ))}
          {current && <a className="stream-mobile-pricing" href="/esoko-next/pricing/">Pricing</a>}
          <div className="stream-mobile-cta">
            <a href="https://insyt-survey.esoko.com/" target="_blank" rel="noreferrer">Get Started</a>
            <a href="/esoko-next/demo/">Book a Demo</a>
          </div>
          <div className="stream-mobile-children">
            <a href="/admin/login?role=hr">HR Login</a>
            <a href="/admin/login?role=content">Content Login</a>
          </div>
        </div>
      )}
    </nav>
  );
}

function FooterSocials() {
  return (
    <div className="stream-footer-socials" aria-label="Esoko social profiles">
      {socials.map(item => (
        <a key={item.name} href={item.href} target="_blank" rel="noopener noreferrer" aria-label={`Esoko on ${item.name} (opens in a new tab)`} title={item.name}>
          <SocialBrandIcon platform={item.name} />
        </a>
      ))}
    </div>
  );
}

export function StreamFooter({ current = false }: { current?: boolean }) {
  return (
    <footer className={`stream-footer${current ? " stream-current-footer" : ""}`}>
      <div className="stream-container">
        <div className="stream-footer-top">
          <div className="stream-footer-brand">
            <a href="/esoko-next/" className="stream-footer-logo-backing" aria-label="Esoko home">
              <img src={`${ASSETS}/esoko-logo.png`} alt="Esoko" />
            </a>
            <p>Empowering Farmers. Transforming Agriculture. Restoring Earth.</p>
          </div>
          <div>
            <p className="stream-footer-social-title">Follow Esoko</p>
            <FooterSocials />
          </div>
        </div>
        <nav className="stream-footer-grid" aria-label="Footer">
          {Object.entries(footerLinks).map(([title, items]) => (
            <div key={title}>
              <h3>{title}</h3>
              <ul>
                {items.map(item => (
                  <li key={item.label}><a href={item.href}>{item.label}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <p className="stream-footer-disclosure">
          Migration preview · noindex. Public content is available here.
          Contact, demo requests and applications stay here. Staff login and admin open the existing website.
        </p>
        <div className="stream-footer-bottom">
          <p>© 2025 Esoko. All rights reserved.</p>
          <p>Accra, Ghana</p>
        </div>
      </div>
    </footer>
  );
}

const logos = [
  { src: "partner-01.webp", alt: "International Finance Corporation (IFC)" },
  { src: "partner-02.webp", alt: "Ghana Meteorological Agency" },
  { src: "partner-03.webp", alt: "Yara" },
  { src: "partner-04.webp", alt: "Food and Agriculture Organization of the United Nations (FAO)" },
  { src: "partner-05.webp", alt: "Plan International" },
  { src: "partner-06.webp", alt: "Ghana National Household Registry (GNHR)" },
  { src: "partner-07.webp", alt: "World Bank" },
  { src: "partner-08.webp", alt: "Tokyo International University" },
  { src: "partner-09.webp", alt: "Ministry of Food and Agriculture, Ghana" },
  { src: "partner-10.webp", alt: "Ministry of Gender, Children and Social Protection, Ghana" },
  { src: "partner-11.webp", alt: "Deutsche Gesellschaft für Internationale Zusammenarbeit (GIZ)" },
  { src: "partner-12.webp", alt: "United States Agency for International Development (USAID)" },
];

export function TrustSection({ current = false }: { current?: boolean }) {
  const [manualPause, setManualPause] = useState(false);
  const [interactionPause, setInteractionPause] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const renderedLogos = reduced ? logos : [...logos, ...logos];
  const pause = manualPause || interactionPause;
  return (
    <section
      className={`stream-trust${current ? " stream-trust-current" : " stream-trust-proposed"}`}
      aria-label="Trusted partners"
      data-testid="trusted-partners"
    >
      <div className="stream-trust-intro">
        <h2>Trusted by Governments, NGOs and Enterprises Across Africa</h2>
        <p>
          For more than 18 years, Esoko has partnered with governments, development
          agencies, NGOs, financial institutions, and private enterprises to digitally
          transform agriculture and improve the livelihoods of millions of farmers
          across Africa.
        </p>
      </div>
      <div className="stream-logo-actions">
        {!reduced && (
          <button
            type="button"
            className="stream-pause"
            aria-pressed={manualPause}
            onClick={() => setManualPause(value => !value)}
          >
            {manualPause ? "Resume logo scrolling" : "Pause logo scrolling"}
          </button>
        )}
      </div>
      {(reduced || current) && <p className="stream-partner-hint">Swipe to explore our partners</p>}
      <div
        className="stream-logo-viewport"
        role="region"
        aria-label="Partner logo carousel"
        tabIndex={0}
        onMouseEnter={() => setInteractionPause(true)}
        onMouseLeave={() => setInteractionPause(false)}
        onFocus={() => setInteractionPause(true)}
        onBlur={() => setInteractionPause(false)}
      >
        <div className={`stream-logo-track${current ? " stream-logo-track--current" : ""}${pause || reduced ? " is-paused" : ""}`} style={{ animationPlayState: pause || reduced ? "paused" : "running" }}>
          {renderedLogos.map((logo, index) => (
            <div
              key={`${logo.src}-${index}`}
              className={`stream-logo-card${index >= logos.length ? " stream-logo-copy" : ""}`}
              aria-hidden={index >= logos.length ? true : undefined}
            >
              <img src={`${ASSETS}/${logo.src}`} alt={index >= logos.length ? "" : logo.alt} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
