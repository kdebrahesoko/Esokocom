'use client';
import './navigation-refresh.css';
import { usesOverlayHeader } from '@/lib/hero-landings';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { SiteLink as Link } from '@/components/site/SiteLink';
import { DEMO_HREF, NEXT_BASE_PATH, normalizeSitePath } from '@/lib/site-links';
import { ISSUE_REPORTING_URL } from '@/lib/site-config';

/** Basepath-free, trailing-slash-free pathname (e.g. "/resources/blog"). */
function useLocation(): [string] {
  return [normalizeSitePath(usePathname())];
}
import {
  Menu, X, ChevronDown, ChevronUp, ArrowRight, Loader2, BrainCircuit,
  ClipboardList, FileSearch, BookOpen, ShoppingCart, Wheat, Building2,
  Sprout, Wallet, GraduationCap, Handshake, Newspaper, Calendar, Mail,
  TrendingUp, Video, Star, ExternalLink, Target, Images, Landmark,
  HeartHandshake, Leaf, Sun, Truck, Send, UsersRound, Megaphone, PenLine,
  Mic, Quote, BookMarked, FileBarChart, LifeBuoy, LayoutGrid, CloudSun,
  ChartNoAxesCombined, BriefcaseBusiness, Code2,
} from 'lucide-react';
import { Button } from '@workspace/esoko-design-system/components/ui/button';
import { LanguageSwitcher } from '@/components/site/LanguageSwitcher';
import type { ResourceListItem } from '@/lib/resources';
import { API_TYPE_TO_PUBLIC, resolveImageUrl, formatResourceDate } from '@/lib/resources';

const GET_STARTED_HREF = 'https://insyt-survey.esoko.com/';

/* ------------------------------------------------------------------ */
/* NAV DATA — Company / Sectors / Solutions only (Resources handled separately) */
/* ------------------------------------------------------------------ */

const NAV_ITEMS = [
  {
    label: 'Company',
    footerHref: '/company',
    columns: [
      {
        heading: 'About Esoko',
        links: [
          { label: 'About Esoko',       icon: Sprout,    desc: 'Our story since 2008',                    href: '/company' },
          { label: 'Our Mission',       icon: Target,    desc: 'The purpose behind our work',             href: '/company#mission' },
          { label: 'Company Overview',  icon: Building2, desc: 'Who we are and what we do',                href: '/company#overview' },
          { label: 'Our Impact',        icon: ChartNoAxesCombined, desc: 'The communities we serve',        href: '/company#impact' },
          { label: 'Gallery',            icon: Images,    desc: 'Field work, people, and technology',       href: '/company#gallery' },
        ],
      },
      {
        heading: 'People & Leadership',
        links: [
          { label: 'Our Leadership',    icon: UsersRound, desc: 'Executive team and board',                href: '/company#team' },
          { label: 'Careers',            icon: BriefcaseBusiness, desc: 'Join our team',                    href: '/careers' },
        ],
      },
      {
        heading: 'Trust & Partners',
        links: [
          { label: 'Partners & Certifications', icon: Handshake, desc: 'Organisations we work alongside',  href: '/company#partners' },
          { label: 'Market Opportunity',       icon: TrendingUp, desc: 'Research and opportunity insights', href: '/resources/research' },
          { label: 'Contact Us',                icon: Mail,      desc: 'Start a conversation with Esoko',   href: '/#contact' },
        ],
      },
    ],
  },
  {
    label: 'Sectors',
    footerHref: '/sectors',
    columns: [
      {
        heading: 'Public Sector',
        links: [
          { label: 'Agriculture',         icon: Wheat,          desc: 'Smallholder & commercial farmers', href: '/sectors/agriculture' },
          { label: 'Government',          icon: Landmark,       desc: 'National programme management', href: '/sectors/government' },
          { label: 'NGOs & Development',  icon: HeartHandshake, desc: 'Beneficiary management & M&E', href: '/sectors/ngos-development' },
          { label: 'Education',           icon: GraduationCap,  desc: 'Agricultural training & extension', href: '/sectors/education' },
        ],
      },
      {
        heading: 'Private Sector',
        links: [
          { label: 'Sustainability',        icon: Leaf,      desc: 'Carbon & climate-smart farming', href: '/sectors/sustainability' },
          { label: 'Financial Inclusion',   icon: Wallet,    desc: 'Digital credit & insurance', href: '/sectors/financial-inclusion' },
          { label: 'Renewable Energy',      icon: Sun,       desc: 'Solar adoption tracking', href: '/sectors/renewable-energy' },
          { label: 'Supply Chain',          icon: Truck,     desc: 'Farm-to-market traceability', href: '/sectors/supply-chain' },
        ],
      },
    ],
  },
  {
    label: 'Products & Services',
    footerHref: '/products-services',
    columns: [
      {
        heading: 'Esoko Platform Ecosystem',
        overviewHref: '/products-services',
        links: [
          { label: 'Insyt & Survey',  icon: ClipboardList,  desc: 'Field Operations & AI-powered Data Collection', href: 'https://insyt-survey.esoko.com/', external: true },
          { label: 'Push Messaging',  icon: Send,           desc: 'Reach Millions Instantly',                      href: 'https://push.esoko.com/',          external: true },
          { label: 'E Content',       icon: BookOpen,       desc: 'Agricultural Advisory',                         href: 'https://content-web.esoko.com/',   external: true },
          { label: 'Marketplace',     icon: ShoppingCart,   desc: 'Connect Farmers to Buyers',                     href: '/solutions/marketplace' },
        ],
      },
      {
        heading: 'Services',
        links: [
          { label: 'DCaaS',                icon: UsersRound,    desc: 'Data Collection as a Service',        href: '/solutions/deployments' },
          { label: 'Esoko AI Hub',         icon: BrainCircuit,  desc: 'Explore AI for the last mile',        href: '/solutions/ai-hub' },
          { label: 'Software Development', icon: Code2,         desc: 'Custom AgTech Solutions',             href: '/products-services#software-dev' },
          { label: 'Messaging Services',   icon: Megaphone,     desc: 'Managed Push Campaigns',             href: '/solutions/messaging' },
          { label: 'Content Services',     icon: PenLine,       desc: 'Editorial & Advisory Delivery',      href: '/solutions/content' },
        ],
      },
    ],
  },
];

/* Resources mega-menu link definitions */
const EXPLORE_LINKS = [
  { label: 'Blog',             icon: Newspaper,  desc: 'Insights on African agriculture',   href: '/resources/blog' },
  { label: 'Webinars',         icon: Video,      desc: 'Live and on-demand sessions',        href: '/resources/webinars' },
  { label: 'Events',           icon: Calendar,   desc: 'Summits and field days',             href: '/resources/events' },
  { label: 'Podcasts',         icon: Mic,        desc: 'Conversations with innovators',      href: '/resources/podcasts' },
  { label: 'Customer Stories', icon: Quote,      desc: 'Transformation case studies',        href: '/resources/customer-stories' },
  { label: 'Weather',          icon: CloudSun,   desc: 'Forecasts and official warnings',    href: '/weather' },
];

const LEARN_LINKS: NavLink[] = [
  { label: 'Learn',            icon: GraduationCap, desc: 'Free agricultural learning hub',     href: '/resources/learn' },
  { label: 'Guides',           icon: BookMarked,    desc: 'Practical how-to guides',            href: '/resources/guides' },
  { label: 'Reports',          icon: FileBarChart,  desc: 'Data-driven analysis & publications', href: '/resources/reports' },
  { label: 'Research',         icon: FileSearch,    desc: 'Academic & applied research',         href: '/resources/research' },
  {
    label: 'Documentation',
    icon: LifeBuoy,
    desc: 'Help guides & issue reporting',
    href: ISSUE_REPORTING_URL,
    external: true,
    subLinks: [
      { label: 'Support Ticket', desc: 'Submit or track an issue', href: ISSUE_REPORTING_URL, external: true },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Types                                                                */
/* ------------------------------------------------------------------ */

interface NavSubLink {
  label: string;
  desc?: string;
  href: string;
  external?: boolean;
}

interface NavLink {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  desc: string;
  href?: string;
  external?: boolean; // opens in new tab, renders <a> instead of <Link>
  subLinks?: NavSubLink[];
}

interface NavColumn {
  heading: string;
  overviewHref?: string;
  links: NavLink[];
}

interface NavItem {
  label: string;
  columns: NavColumn[];
  footerHref?: string; // optional "view all" URL for the dropdown footer
}

/* ------------------------------------------------------------------ */
/* Navbar                                                               */
/* ------------------------------------------------------------------ */

export function Navbar() {
  const prefersReducedMotion = useReducedMotion();
  const [location] = useLocation();
  const hasHero = usesOverlayHeader(location);
  const [scrolled, setScrolled]     = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const nav = navRef.current;
        const hadFocusInside = !!nav && nav.contains(document.activeElement);
        setActiveMenu(null);
        setMobileOpen(false);
        // Return focus to the control that opened the menu.
        if (hadFocusInside) {
          const trigger = nav?.querySelector<HTMLElement>('[aria-expanded="true"][data-menu-trigger]');
          trigger?.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const toggle = useCallback((label: string) => {
    setActiveMenu(prev => (prev === label ? null : label));
  }, []);

  // Only the homepage and restored Careers/Resources landings have overlay headers.
  const isScrolledOrMenuOpen = !hasHero || scrolled || !!activeMenu || mobileOpen;

  // Close desktop dropdowns when keyboard focus leaves the navigation.
  const onNavBlur = (e: React.FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setActiveMenu(null);
  };

  return (
    <nav
      ref={navRef}
      aria-label="Main"
      onBlur={onNavBlur}
      className={`esoko-navbar fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolledOrMenuOpen
          ? 'bg-white/95 backdrop-blur-md shadow-sm py-3'
          : 'bg-transparent py-5'
      }`}
      data-testid="navbar"
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center z-10" data-testid="nav-logo" aria-label="Esoko home">
            <img
              src={`${NEXT_BASE_PATH}/site-assets/esoko-logo.png`}
              alt="Esoko"
              style={{ height: '44px', width: 'auto', display: 'block', transition: 'filter 0.3s ease' }}
            />
          </Link>

          {/* Desktop nav */}
          <div className="hidden xl:flex items-center gap-1">
            {NAV_ITEMS.map(item => (
              <DesktopDropdown
                key={item.label}
                item={item}
                isOpen={activeMenu === item.label}
                isScrolled={isScrolledOrMenuOpen}
                onToggle={() => toggle(item.label)}
                onClose={() => setActiveMenu(null)}
              />
            ))}
            {/* Resources — special 3-column mega-menu */}
            <ResourcesMegaMenu
              isOpen={activeMenu === 'Resources'}
              isScrolled={isScrolledOrMenuOpen}
              onToggle={() => toggle('Resources')}
              onClose={() => setActiveMenu(null)}
            />
          </div>

          {/* Public actions; staff routes remain available outside the navigation. */}
          <div className="hidden xl:flex items-center gap-2">
            <LanguageSwitcher
              id="desktop"
              isOpen={activeMenu === 'Language-desktop'}
              isScrolled={isScrolledOrMenuOpen}
              onToggle={() => toggle('Language-desktop')}
              onClose={() => setActiveMenu(null)}
            />
            <Button asChild className="rounded-full bg-brand hover:bg-brand/80 text-white">
              <a href={GET_STARTED_HREF} data-testid="nav-get-started" onClick={() => setActiveMenu(null)}>
                Get Started
              </a>
            </Button>

            <Button
              asChild
              className={`w-[138px] shrink-0 rounded-full px-6 font-medium transition-colors ${
                isScrolledOrMenuOpen
                  ? 'bg-brand hover:bg-brand/80 text-white'
                  : 'bg-white text-brand hover:bg-white/90'
              }`}
              data-testid="nav-book-demo"
            >
              {/* Handoff to the existing site's contact/demo section. */}
              <a href={DEMO_HREF} onClick={() => setActiveMenu(null)}>Book a Demo</a>
            </Button>
          </div>

          {/* Mobile: language menu beside the menu toggle */}
          <LanguageSwitcher
            id="mobile"
            className="xl:hidden ml-auto mr-1"
            compact
            isOpen={activeMenu === 'Language-mobile'}
            isScrolled={isScrolledOrMenuOpen}
            onToggle={() => { setMobileOpen(false); toggle('Language-mobile'); }}
            onClose={() => setActiveMenu(null)}
          />

          {/* Mobile toggle */}
          <button
            className={`xl:hidden p-2 rounded-md transition-colors ${
              isScrolledOrMenuOpen ? 'text-foreground' : 'text-white'
            }`}
            type="button"
            data-menu-trigger
            onClick={() => { setMobileOpen(v => !v); setActiveMenu(null); }}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="site-mobile-menu"
            data-testid="nav-mobile-toggle"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
            className="xl:hidden bg-white border-b border-border shadow-xl max-h-[calc(100vh-68px)] overflow-y-auto overscroll-contain"
            id="site-mobile-menu"
            data-testid="mobile-menu"
          >
            <div className="flex flex-col py-4 px-6 gap-2">
              {NAV_ITEMS.map(item => (
                <MobileNavSection key={item.label} item={item} onClose={() => setMobileOpen(false)} />
              ))}
              {/* Resources mobile section */}
              <ResourcesMobileSection onClose={() => setMobileOpen(false)} />
              <Button asChild className="w-full bg-brand hover:bg-brand/80 text-white rounded-full mt-2">
                <a href={GET_STARTED_HREF} data-testid="mobile-get-started" onClick={() => setMobileOpen(false)}>
                  Get Started
                </a>
              </Button>

              <Button
                asChild
                className="w-full bg-brand hover:bg-brand/80 text-white rounded-full mt-2"
                data-testid="mobile-book-demo"
              >
                <a href={DEMO_HREF} onClick={() => setMobileOpen(false)}>Book a Demo</a>
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Desktop Dropdown (generic — Company, Sectors, Solutions)            */
/* ------------------------------------------------------------------ */

function PlatformOverviewLink({ column, onClose }: { column: NavColumn; onClose: () => void }) {
  if (!column.overviewHref) return null;
  return <Link
    href={column.overviewHref}
    onClick={() => handleNavLinkClick(column.overviewHref!, onClose)}
    className="ecosystem-overview-link group"
    data-testid="nav-ecosystem-overview"
  >
    <span className="ecosystem-overview-icon" aria-hidden="true"><LayoutGrid className="h-6 w-6" /></span>
    <span className="min-w-0 flex-1">
      <span className="ecosystem-overview-title">{column.heading}</span>
      <span className="ecosystem-overview-desc" aria-hidden="true">View all platforms</span>
    </span>
    <ArrowRight className="ecosystem-overview-arrow h-4 w-4" aria-hidden="true" />
  </Link>;
}

function isNavItemActive(label: string, location: string) {
  if (label === 'Company') return location === '/company' || location.startsWith('/company/');
  if (label === 'Sectors') return location === '/sectors' || location.startsWith('/sectors/');
  if (label === 'Products & Services') {
    return ['/products-services', '/solutions'].some(path => location === path || location.startsWith(`${path}/`));
  }
  return false;
}

function DesktopDropdown({
  item, isOpen, isScrolled, onToggle, onClose,
}: {
  item: NavItem; isOpen: boolean; isScrolled: boolean;
  onToggle: () => void; onClose: () => void;
}) {
  const isCompany = item.label === 'Company';
  const TriggerIcon = item.label === 'Company' ? Sprout : item.label === 'Sectors' ? Wheat : LayoutGrid;
  const prefersReducedMotion = useReducedMotion();
  const menuId = `site-menu-${item.label.toLowerCase().replace(/[^a-z]+/g, '-')}`;
  const isActive = isNavItemActive(item.label, useLocation()[0]);
  const openByArrow = (direction: 'first' | 'last') => {
    if (!isOpen) onToggle();
    window.requestAnimationFrame(() => {
      const links = document.querySelectorAll<HTMLElement>(`#${menuId} a, #${menuId} button`);
      links[direction === 'last' ? links.length - 1 : 0]?.focus();
    });
  };

  return (
    <div className="relative">
      <button
        className={`flex items-center gap-1 px-4 py-2 rounded-md font-medium text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
          isScrolled
            ? isOpen || isActive ? 'text-primary bg-primary/5' : 'text-foreground/80 hover:text-primary hover:bg-primary/5'
            : isOpen ? 'text-white bg-white/15' : 'text-white/90 hover:text-white hover:bg-white/10'
        }`}
        type="button"
        data-menu-trigger
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-current={isActive ? 'page' : undefined}
        onClick={onToggle}
        onKeyDown={event => {
          if (event.key === 'ArrowDown') { event.preventDefault(); openByArrow('first'); }
          if (event.key === 'ArrowUp') { event.preventDefault(); openByArrow('last'); }
        }}
        data-testid={`nav-${item.label.toLowerCase()}`}
      >
        <TriggerIcon aria-hidden="true" className="h-5 w-5" />
        {item.label}
        {isOpen
          ? <ChevronUp aria-hidden="true" className="h-5 w-5 opacity-70" />
          : <ChevronDown aria-hidden="true" className="h-5 w-5 opacity-70" />}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
            className={`${
              isCompany
                ? 'fixed top-[68px] left-4 right-4 mx-auto w-auto max-w-[980px]'
                : `absolute top-full left-1/2 -translate-x-1/2 mt-2 ${item.label === 'Products & Services' ? 'w-[600px]' : 'w-[520px]'}`
            } bg-white rounded-2xl shadow-2xl border border-border overflow-hidden`}
            id={menuId}
          >
            <div className={`grid gap-0 divide-x divide-border ${isCompany ? 'grid-cols-3' : 'grid-cols-2'}`}>
              {item.columns.map(col => (
                <div key={col.heading} className={`p-5 min-w-0${col.overviewHref ? ' ecosystem-group' : ''}`}
                  role={col.overviewHref ? 'group' : undefined} aria-label={col.overviewHref ? col.heading : undefined}>
                  {col.overviewHref ? <div className="mb-3"><PlatformOverviewLink column={col} onClose={onClose} /></div> : <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3 px-2">
                    {col.heading}
                  </p>}
                  <ul className="space-y-1">
                    {col.links.map(link => {
                      const Icon = link.icon;
                      const inner = (
                        <>
                          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/15 transition-colors mt-0.5">
                            <Icon className="w-6 h-6 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground group-hover:text-brand transition-colors flex items-center gap-1.5">
                              {link.label}
                              {link.external && <ExternalLink className="w-3 h-3 text-muted-foreground group-hover:text-brand/60 flex-shrink-0" />}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">{link.desc}</p>
                          </div>
                        </>
                      );
                      const sharedCls = "w-full flex items-start gap-3 px-2 py-2.5 rounded-xl hover:bg-brand/5 text-left transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-brand";
                      return (
                        <li key={link.label}>
                          {link.external && link.href ? (
                            <a
                              href={link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${link.label} — opens in a new tab`}
                              className={sharedCls}
                              onClick={() => handleNavLinkClick(link.href!, onClose)}
                              data-testid={`menu-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                            >
                              {inner}
                            </a>
                          ) : link.href ? (
                            <Link
                              href={link.href}
                              className={sharedCls}
                              onClick={() => handleNavLinkClick(link.href!, onClose)}
                              data-testid={`menu-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                            >
                              {inner}
                            </Link>
                          ) : (
                            <button
                              className={sharedCls}
                              onClick={onClose}
                              data-testid={`menu-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                            >
                              {inner}
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
            {isCompany && <CompanyFeaturedCard onClose={onClose} />}
            <div className="bg-brand/5 border-t border-border px-5 py-3 flex items-center justify-end">
              {item.footerHref ? (
                <Link
                  href={item.footerHref}
                  className="inline-flex min-h-11 items-center text-xs font-semibold text-brand hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded"
                  onClick={onClose}
                >
                  View all {item.label} →
                </Link>
              ) : (
                <button
                  className="inline-flex min-h-11 items-center text-xs font-semibold text-brand hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded"
                  onClick={onClose}
                >
                  Explore all {item.label.toLowerCase()} →
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function handleNavLinkClick(href: string, onClose: () => void) {
  onClose();
  const hash = href.split('#')[1];
  if (!hash) return;

  // Wouter updates history without the browser's native anchor jump. Give the
  // route one tick to render, then bring same-page anchors into view.
  window.setTimeout(() => {
    document.getElementById(decodeURIComponent(hash))?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
  }, 0);
}

function CompanyFeaturedCard({ onClose, mobile = false }: { onClose: () => void; mobile?: boolean }) {
  return (
    <div className={mobile ? 'pt-4 mt-2 border-t border-gray-100' : 'border-t border-border p-5'}>
      <Link
        href="/company"
        onClick={onClose}
        className={`group relative block overflow-hidden rounded-2xl bg-[#042B10] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
          mobile ? '' : 'min-h-[150px]'
        }`}
        data-testid={mobile ? 'mobile-company-feature' : 'menu-company-feature'}
      >
        <img
          src={`${NEXT_BASE_PATH}/site-assets/about-hero.jpg`}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
            mobile ? 'h-40' : 'h-full'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#042B10]/95 via-[#042B10]/75 to-[#042B10]/25" />
        <div className={`relative z-10 flex flex-col justify-center ${mobile ? 'min-h-40 p-5' : 'min-h-[150px] max-w-xl p-6'}`}>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-300 mb-2">
            Our purpose
          </p>
          <p className="max-w-md text-xl font-heading font-bold leading-tight text-white">
            Empowering farmers. Restoring Earth.
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white group-hover:text-emerald-200 transition-colors">
            Discover Esoko <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </Link>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Resources Mega-Menu (3 columns: Explore / Learn / Featured)         */
/* ------------------------------------------------------------------ */

function ResourcesMegaMenu({
  isOpen, isScrolled, onToggle, onClose,
}: {
  isOpen: boolean; isScrolled: boolean;
  onToggle: () => void; onClose: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [location] = useLocation();
  const [featured, setFeatured]             = useState<ResourceListItem | null>(null);
  const [featuredLoading, setFeaturedLoading] = useState(false);
  const fetchedRef = useRef(false);
  const openByArrow = (direction: 'first' | 'last') => {
    if (!isOpen) onToggle();
    window.requestAnimationFrame(() => {
      const links = document.querySelectorAll<HTMLElement>('#site-menu-resources a, #site-menu-resources button');
      links[direction === 'last' ? links.length - 1 : 0]?.focus();
    });
  };

  // Fetch once on first open
  useEffect(() => {
    if (!isOpen || fetchedRef.current) return;
    fetchedRef.current = true;
    setFeaturedLoading(true);
    // Public, read-only GET of the featured resource (same endpoint as the existing site).
    fetch('/api/resources?status=published&featured=true&limit=1', { credentials: 'omit' })
      .then(r => r.ok ? r.json() : { resources: [] })
      .then(data => setFeatured(data.resources?.[0] ?? null))
      .catch(() => setFeatured(null))
      .finally(() => setFeaturedLoading(false));
  }, [isOpen]);

  const isResourcesActive = location.startsWith('/resources');
  const base = '/';

  const featuredHref = featured
    ? `/resources/${API_TYPE_TO_PUBLIC[featured.typeSlug] ?? 'blog'}/${featured.slug}`
    : '/resources';

  const featuredImg = featured
    ? resolveImageUrl(featured.featuredImageUrl, base)
    : null;

  function NavMenuLink({ link, onClose }: { link: NavLink; onClose: () => void }) {
    const Icon = link.icon;
    const isActive = location === link.href || location.startsWith(link.href + '/');
    const inner = (
      <div className={`w-full flex items-start gap-3 px-2 py-2.5 rounded-xl transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
        isActive ? 'bg-brand/10 text-brand' : 'hover:bg-brand/5'
      }`}>
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors mt-0.5 ${
          isActive ? 'bg-brand/20' : 'bg-brand/10 group-hover:bg-brand/20'
        }`}>
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <div>
          <p className={`text-sm font-medium transition-colors ${isActive ? 'text-brand' : 'text-foreground group-hover:text-brand'}`}>
            {link.label}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">{link.desc}</p>
        </div>
      </div>
    );

    const mainEl = link.external && link.href ? (
      <a
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${link.label}: ${link.desc} (opens in a new tab)`}
        className="block min-h-11 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        onClick={onClose}
        data-testid={`menu-resources-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
      >
        {inner}
      </a>
    ) : link.href ? (
      <Link
        href={link.href}
        className="block"
        onClick={onClose}
        data-testid={`menu-resources-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
      >
        {inner}
      </Link>
    ) : (
      <div
        className="block opacity-50 cursor-default"
        aria-disabled="true"
      >
        {inner}
        <p className="text-[10px] text-muted-foreground px-2 pb-1 -mt-1 ml-11">Coming soon</p>
      </div>
    );

    if (!link.subLinks?.length) return mainEl;

    return (
      <div>
        {mainEl}
        <ul className="ml-11 mt-0.5 space-y-0.5 border-l border-border pl-3" role="list">
          {link.subLinks.map(sub => (
            <li key={sub.label}>
              <a
                href={sub.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${sub.label}${sub.desc ? `: ${sub.desc}` : ''} (opens in a new tab)`}
                className="flex min-h-11 items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-foreground/85 transition-colors hover:bg-brand/5 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                onClick={onClose}
                data-testid={`menu-resources-sub-${sub.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <span>{sub.label}</span>
                <ExternalLink className="h-3 w-3 shrink-0 text-muted-foreground" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        className={`flex items-center gap-1 px-4 py-2 rounded-md font-medium text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
          isScrolled
            ? isResourcesActive || isOpen
              ? 'text-brand bg-brand/5'
              : 'text-foreground/80 hover:text-brand hover:bg-brand/5'
            : isResourcesActive || isOpen
            ? 'text-white bg-white/15'
            : 'text-white/90 hover:text-white hover:bg-white/10'
        }`}
        type="button"
        data-menu-trigger
        aria-expanded={isOpen}
        aria-controls="site-menu-resources"
        aria-current={isResourcesActive ? 'page' : undefined}
        onClick={onToggle}
        onKeyDown={event => {
          if (event.key === 'ArrowDown') { event.preventDefault(); openByArrow('first'); }
          if (event.key === 'ArrowUp') { event.preventDefault(); openByArrow('last'); }
        }}
        data-testid="nav-resources"
      >
        <BookOpen aria-hidden="true" className="h-5 w-5" />
        Resources
        {isOpen
          ? <ChevronUp aria-hidden="true" className="h-5 w-5 opacity-70" />
          : <ChevronDown aria-hidden="true" className="h-5 w-5 opacity-70" />}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
            className="absolute top-full right-0 mt-2 w-[720px] bg-white rounded-2xl shadow-2xl border border-border overflow-hidden"
            id="site-menu-resources"
            aria-label="Resources menu"
          >
            {/* Header */}
            <div className="px-6 pt-5 pb-4 border-b border-border bg-gradient-to-r from-emerald-50 to-white">
              <p className="text-base font-bold text-foreground">Resources</p>
              <p className="text-sm text-muted-foreground mt-0.5">
                Insights, knowledge and stories from Esoko.
              </p>
            </div>

            {/* 3-column body */}
            <div className="grid grid-cols-3 divide-x divide-border">

              {/* Col 1: Explore */}
              <div className="p-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3 px-2">
                  Explore
                </p>
                <ul className="space-y-0.5" role="list">
                  {EXPLORE_LINKS.map(link => (
                    <li key={link.label}>
                      <NavMenuLink link={link} onClose={onClose} />
                    </li>
                  ))}
                </ul>
              </div>

              {/* Col 2: Learn */}
              <div className="p-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3 px-2">
                  Learn
                </p>
                <ul className="space-y-0.5" role="list">
                  {LEARN_LINKS.map(link => (
                    <li key={link.label}>
                      <NavMenuLink link={link} onClose={onClose} />
                    </li>
                  ))}
                </ul>
              </div>

              {/* Col 3: Featured */}
              <div className="p-5 flex flex-col">
                <div className="flex items-center gap-1.5 mb-3 px-2">
                  <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Featured
                  </p>
                </div>

                {/* Loading skeleton */}
                {featuredLoading && (
                  <div className="flex-1 flex items-center justify-center py-6">
                    <Loader2 className="w-5 h-5 text-brand animate-spin" />
                  </div>
                )}

                {/* Featured resource card */}
                {!featuredLoading && featured && (
                  <Link
                    href={featuredHref}
                    onClick={onClose}
                    className="group flex flex-col gap-3 rounded-xl overflow-hidden border border-border hover:border-brand/30 hover:shadow-md transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    data-testid="menu-resources-featured"
                  >
                    {/* Thumbnail */}
                    <div className="relative w-full h-28 bg-gradient-to-br from-emerald-800 to-emerald-600 overflow-hidden">
                      {featuredImg && (
                        <img
                          src={featuredImg}
                          alt={featured.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                      {featured.categoryName && (
                        <span className="absolute top-2 left-2 text-[10px] font-semibold bg-white/90 text-emerald-800 rounded-full px-2 py-0.5">
                          {featured.categoryName}
                        </span>
                      )}
                    </div>
                    {/* Content */}
                    <div className="px-3 pb-3 flex flex-col gap-1.5">
                      <p className="text-sm font-semibold text-foreground group-hover:text-brand transition-colors line-clamp-2 leading-snug">
                        {featured.title}
                      </p>
                      {featured.shortDescription && (
                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                          {featured.shortDescription}
                        </p>
                      )}
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-[11px] text-muted-foreground">
                          {formatResourceDate(featured.publishedAt)}
                        </span>
                        <span className="text-[11px] font-semibold text-brand flex items-center gap-0.5">
                          Read More <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  </Link>
                )}

                {/* Empty state */}
                {!featuredLoading && !featured && (
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-6 px-4 rounded-xl bg-emerald-50/50 border border-dashed border-emerald-200">
                    <Star className="w-6 h-6 text-emerald-300 mb-2" />
                    <p className="text-sm font-medium text-emerald-800">Insights coming soon</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      New content is on its way.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="bg-gray-50 border-t border-border px-6 py-3 flex items-center justify-between">
              <Link
                href="/resources"
                onClick={onClose}
                className="flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded"
                data-testid="menu-resources-view-all"
              >
                View All Resources
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile Nav Section (generic)                                        */
/* ------------------------------------------------------------------ */

function MobileNavSection({ item, onClose }: { item: NavItem; onClose: () => void }) {
  const prefersReducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  const isActive = isNavItemActive(item.label, location);
  const TriggerIcon = item.label === 'Company' ? Sprout : item.label === 'Sectors' ? Wheat : LayoutGrid;
  const panelId = `mobile-section-${item.label.toLowerCase().replace(/[^a-z]+/g, '-')}`;
  const openByArrow = () => {
    if (!open) setOpen(true);
    window.requestAnimationFrame(() => document.querySelector<HTMLElement>(`#${panelId} a, #${panelId} button`)?.focus());
  };

  return (
    <div className="border-b border-gray-100 last:border-0">
      <button
        className={`flex min-h-11 items-center justify-between w-full py-3 font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded ${isActive ? 'text-primary' : 'text-foreground'}`}
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-current={isActive ? 'page' : undefined}
        onKeyDown={event => {
          if (event.key === 'ArrowDown') { event.preventDefault(); openByArrow(); }
        }}
        data-testid={`mobile-nav-${item.label.toLowerCase()}`}
      >
        <span className="flex items-center gap-3">
          <TriggerIcon aria-hidden="true" className="h-5 w-5 text-primary" />
          {item.label}
        </span>
        {open ? <ChevronUp aria-hidden="true" className="h-5 w-5" /> : <ChevronDown aria-hidden="true" className="h-5 w-5" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            className="overflow-hidden"
            id={panelId}
          >
            <div className="pb-3 space-y-4">
              {item.columns.map(col => (
                <div key={col.heading} className={col.overviewHref ? 'ecosystem-group' : undefined}
                  role={col.overviewHref ? 'group' : undefined} aria-label={col.overviewHref ? col.heading : undefined}>
                  {col.overviewHref ? <div className="mb-1"><PlatformOverviewLink column={col} onClose={onClose} /></div> : <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1 px-2">
                    {col.heading}
                  </p>}
                  <div className="space-y-1">
                    {col.links.map(link => {
                      const Icon = link.icon;
                      const inner = (
                        <div className="w-full flex items-start gap-3 px-2 py-2 rounded-lg hover:bg-brand/5 text-left transition-colors group">
                          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Icon className="w-6 h-6 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-sm text-foreground/80 group-hover:text-brand transition-colors flex items-center gap-1">
                              {link.label}
                              {link.external && <ExternalLink className="w-3 h-3 text-muted-foreground flex-shrink-0" />}
                            </span>
                            <span className="block text-xs text-muted-foreground mt-0.5 leading-relaxed">
                              {link.desc}
                            </span>
                          </div>
                        </div>
                      );
                      return link.external && link.href ? (
                        <a
                          key={link.label}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${link.label} — opens in a new tab`}
                          className="block"
                          onClick={onClose}
                          data-testid={`mobile-menu-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          {inner}
                        </a>
                      ) : link.href ? (
                        <Link
                          key={link.label}
                          href={link.href}
                          className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-lg"
                          onClick={() => handleNavLinkClick(link.href!, onClose)}
                          data-testid={`mobile-menu-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          {inner}
                        </Link>
                      ) : (
                        <button
                          key={link.label}
                          className="w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-lg"
                          onClick={onClose}
                          data-testid={`mobile-menu-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          {inner}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              {item.label === 'Company' && <CompanyFeaturedCard mobile onClose={onClose} />}
              {/* View all link for items with footerHref */}
              {item.footerHref && (
                <Link
                  href={item.footerHref}
                  onClick={onClose}
                  className="flex min-h-11 items-center gap-1.5 px-2 py-2 text-sm font-semibold text-brand hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded"
                >
                  View All {item.label} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Resources Mobile Section (accordion with all resource links)        */
/* ------------------------------------------------------------------ */

function ResourcesMobileSection({ onClose }: { onClose: () => void }) {
  const prefersReducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  const isResourcesActive = location.startsWith('/resources');
  const panelId = 'mobile-section-resources';
  const openByArrow = () => {
    if (!open) setOpen(true);
    window.requestAnimationFrame(() => document.querySelector<HTMLElement>(`#${panelId} a, #${panelId} button`)?.focus());
  };

  const allLinks: NavColumn[] = [
    { heading: 'Explore', links: EXPLORE_LINKS },
    { heading: 'Learn',   links: LEARN_LINKS   },
  ];

  return (
    <div className="border-b border-gray-100">
      <button
        className={`flex min-h-11 items-center justify-between w-full py-3 font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded ${
          isResourcesActive ? 'text-brand' : 'text-foreground'
        }`}
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-current={isResourcesActive ? 'page' : undefined}
        onKeyDown={event => {
          if (event.key === 'ArrowDown') { event.preventDefault(); openByArrow(); }
        }}
        data-testid="mobile-nav-resources"
      >
        <span className="flex items-center gap-3">
          <BookOpen aria-hidden="true" className="h-5 w-5 text-primary" />
          Resources
        </span>
        {open ? <ChevronUp aria-hidden="true" className="h-5 w-5" /> : <ChevronDown aria-hidden="true" className="h-5 w-5" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            className="overflow-hidden"
            id={panelId}
          >
            <div className="pb-3 space-y-4">
              {allLinks.map(section => (
                <div key={section.heading}>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1 px-2">
                    {section.heading}
                  </p>
                  <div className="space-y-0.5">
                    {section.links.map(link => {
                      const Icon = link.icon;
                      const isActive = link.href && (location === link.href || location.startsWith(link.href + '/'));
                      const inner = (
                        <div className={`w-full flex items-center gap-3 px-2 py-2 rounded-lg transition-colors group ${
                          isActive ? 'bg-brand/10' : 'hover:bg-brand/5'
                        }`}>
                          <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                            isActive ? 'bg-brand/20' : 'bg-brand/10'
                          }`}>
                            <Icon className="w-6 h-6 text-primary" />
                          </div>
                          <span className={`text-sm transition-colors ${
                            isActive ? 'text-brand font-medium' : 'text-foreground/80 group-hover:text-brand'
                          }`}>
                            {link.label}
                          </span>
                          {!link.href && (
                            <span className="ml-auto text-[10px] text-muted-foreground bg-gray-100 px-1.5 py-0.5 rounded-full">
                              Soon
                            </span>
                          )}
                        </div>
                      );
                      const mainEl = link.external && link.href ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${link.label}: ${link.desc} (opens in a new tab)`}
                          className="block min-h-11 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                          onClick={onClose}
                          data-testid={`mobile-menu-resources-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          {inner}
                        </a>
                      ) : link.href ? (
                        <Link
                          href={link.href}
                          className="block"
                          onClick={onClose}
                          data-testid={`mobile-menu-resources-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          {inner}
                        </Link>
                      ) : (
                        <div className="opacity-60 cursor-default">
                          {inner}
                        </div>
                      );
                      return (
                        <div key={link.label}>
                          {mainEl}
                          {link.subLinks?.map(sub => (
                            <a
                              key={sub.label}
                              href={sub.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${sub.label}${sub.desc ? `: ${sub.desc}` : ''} (opens in a new tab)`}
                              className="ml-11 flex min-h-11 items-center justify-between gap-2 rounded-lg border-l border-border pl-3 pr-2 py-2 text-xs font-medium text-foreground/80 transition-colors hover:bg-brand/5 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                              onClick={onClose}
                              data-testid={`mobile-menu-resources-sub-${sub.label.toLowerCase().replace(/\s+/g, '-')}`}
                            >
                              <span>{sub.label}</span>
                              <ExternalLink className="h-3 w-3 shrink-0 text-muted-foreground" aria-hidden="true" />
                            </a>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* View all */}
              <Link
                href="/resources"
                onClick={onClose}
                className="flex min-h-11 items-center gap-1.5 px-2 py-2 text-sm font-semibold text-brand hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded"
                data-testid="mobile-menu-resources-view-all"
              >
                View All Resources <ArrowRight className="w-3.5 h-3.5" />
              </Link>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
