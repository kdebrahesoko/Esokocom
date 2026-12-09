'use client';

import { useState, useEffect, useRef } from 'react';

const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'mission', label: 'Mission' },
  { id: 'vision', label: 'Vision' },
  { id: 'values', label: 'Values' },
  { id: 'overview', label: 'Overview' },
  { id: 'journey', label: 'Journey' },
  { id: 'impact', label: 'Impact' },
  { id: 'team', label: 'Leadership' },
  { id: 'accolades', label: 'Accolades' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'partners', label: 'Partners' },
];

export function CompanyNav() {
  const [active, setActive] = useState('about');
  const [visible, setVisible] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  // Source CompanyPage: jump to URL hash on mount and on hashchange.
  useEffect(() => {
    const scrollToHash = () => {
      const id = window.location.hash.slice(1);
      if (!id) return;
      let decoded: string;
      try { decoded = decodeURIComponent(id); } catch { return; }
      requestAnimationFrame(() => {
        document.getElementById(decoded)?.scrollIntoView({ behavior: 'auto', block: 'start' });
      });
    };
    scrollToHash();
    window.addEventListener('hashchange', scrollToHash);
    return () => window.removeEventListener('hashchange', scrollToHash);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > window.innerHeight * 0.8);
      const sectionElements = SECTIONS.map(s => ({ id: s.id, el: document.getElementById(s.id) })).filter(s => s.el !== null);
      let current = sectionElements[0]?.id || 'about';
      let nearestTop = -Infinity;
      for (const section of sectionElements) {
        const rect = section.el!.getBoundingClientRect();
        if (rect.top <= window.innerHeight / 2 && rect.top > nearestTop) {
          current = section.id;
          nearestTop = rect.top;
        }
      }
      setActive(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!visible) return;
    navRef.current
      ?.querySelector<HTMLButtonElement>(`[data-section-id="${active}"]`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [active, visible]);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className={`fixed top-20 left-0 right-0 z-40 transition-all duration-300 pointer-events-none ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
      <div className="container mx-auto px-4 flex justify-center mt-4">
        <nav
          ref={navRef}
          aria-label="On-page navigation"
           className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-border bg-background px-2 py-2 shadow-md hide-scrollbar"
        >
          {SECTIONS.map(s => (
            <button
              key={s.id}
              type="button"
              onClick={() => scrollToSection(s.id)}
              className={`min-h-11 whitespace-nowrap rounded-full px-4 py-2 text-base font-semibold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                active === s.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-primary'
              }`}
              aria-current={active === s.id ? 'step' : undefined}
              data-testid={`company-nav-${s.id}`}
              data-section-id={s.id}
            >
              {s.label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
