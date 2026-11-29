'use client';

import { DEMO_HREF, NEXT_BASE_PATH } from '@/lib/site-links';
import { localizeHref, stripLocalePrefix } from '@/i18n/paths';

/**
 * Compatibility for copied demo buttons: open() navigates to the Next demo form.
 * The new standalone form replaces the original URL-less global modal.
 * Same shape as the source context so copied components keep working.
 */
export function openBookDemoHandoff() {
  // Stay in the visitor's current language.
  const current = window.location.pathname.slice(NEXT_BASE_PATH.length) || '/';
  window.location.assign(localizeHref(DEMO_HREF, stripLocalePrefix(current).locale));
}

const VALUE = { isOpen: false, open: openBookDemoHandoff, close: () => {} };

export function useBookDemo() {
  return VALUE;
}
