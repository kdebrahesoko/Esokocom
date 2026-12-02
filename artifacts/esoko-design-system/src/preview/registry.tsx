import { lazy, type ComponentType } from 'react';
import { OverviewPage, LogoPage, ColorsPage, FontsPage, LayoutPage, GuidelinesPage } from './foundations';
export const DESIGN_SYSTEM = {
  title: 'Esoko Design System',
  description: 'Extracted from Esoko Next.js: clear information, real people, and a consistent agricultural technology brand.',
};
type Entry = { id: string; name: string; description: string; Page: ComponentType };
export type NavGroup = { name: string; entries: Entry[] };
export const OVERVIEW_ENTRY: Entry = { id: 'overview', name: 'Overview', description: 'Source-backed foundations and eight component families', Page: OverviewPage };
export const NAV_GROUPS: NavGroup[] = [
  { name: 'Brand', entries: [{ id: 'brand-logo', name: 'Official logo', description: 'Existing Esoko brand mark', Page: LogoPage }] },
  { name: 'Colors', entries: [{ id: 'colors-palette', name: 'Palette and contrast', description: 'Source light roles and derived dark roles', Page: ColorsPage }] },
  { name: 'Fonts', entries: [{ id: 'fonts-typography', name: 'Typography', description: 'Inter and Plus Jakarta Sans', Page: FontsPage }] },
  { name: 'Layout', entries: [{ id: 'layout-foundations', name: 'Spacing and surfaces', description: 'Source spacing scale, radii and layout principles', Page: LayoutPage }] },
  { name: 'Actions', entries: [
    { id: 'button', name: 'Button', description: 'Source variants, sizes, disabled and asChild behavior', Page: lazy(() => import('./demos/button')) },
    { id: 'company-actions', name: 'Company actions', description: 'In-page scrolling and explicit demo handoff', Page: lazy(() => import('./demos/company-actions')) },
    { id: 'scroll-button', name: 'Scroll button', description: 'Reduced-motion aware scrolling and optional bounce', Page: lazy(() => import('./demos/scroll-button')) },
  ] },
  { name: 'Forms and feedback', entries: [{ id: 'form-fields', name: 'Fields and feedback', description: 'Labels, errors, pending and success states', Page: lazy(() => import('./demos/form-fields')) }] },
  { name: 'Icons', entries: [{ id: 'social-brand-icon', name: 'Social brand icons', description: 'Five original platform marks with accessible control examples', Page: lazy(() => import('./demos/social-brand-icon')) }] },
  { name: 'Content', entries: [{ id: 'content-guidelines', name: 'Writing and imagery', description: 'Source-derived composition and language guidelines', Page: GuidelinesPage }] },
  { name: 'Motion', entries: [
    { id: 'offering-motion', name: 'Offering motion', description: 'Motion, FadeUp and RevealUp', Page: lazy(() => import('./demos/motion')) },
    { id: 'company-reveal', name: 'Company reveal', description: 'Source reveal boundary and reduced-motion behavior', Page: lazy(() => import('./demos/reveal')) },
    { id: 'hero-dots', name: 'Hero dots', description: 'Original decorative effect with reduced-motion behavior', Page: lazy(() => import('./demos/hero-dots')) },
  ] },
];
export const ALL_ENTRIES = [OVERVIEW_ENTRY, ...NAV_GROUPS.flatMap(g => g.entries)];
if (new Set(ALL_ENTRIES.map(e => e.id)).size !== ALL_ENTRIES.length) throw new Error('Duplicate preview page ID');
