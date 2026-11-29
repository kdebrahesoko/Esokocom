'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { HOME_SECTION_DESTINATIONS } from '@/lib/site-links';
import { useLocaleCode } from '@/i18n/I18nProvider';
import { localizePath } from '@/i18n/paths';

/** Source HomePage behaviour: jump to the URL hash section after first render. */
export function HashScroll() {
  const router = useRouter();
  const locale = useLocaleCode();
  useEffect(() => {
    let frame: number | undefined;
    function followHash() {
      if (frame !== undefined) cancelAnimationFrame(frame);
      const id = window.location.hash.slice(1);
      if (!id) return;
      let decoded: string;
      try { decoded = decodeURIComponent(id); } catch { return; }
      const destination = HOME_SECTION_DESTINATIONS[decoded];
      if (destination) {
        // Next's router adds basePath itself, unlike ordinary <a href> values.
        router.replace(localizePath(destination, locale));
        return;
      }
      frame = requestAnimationFrame(() => {
        document.getElementById(decoded)?.scrollIntoView({ behavior: 'auto', block: 'start' });
      });
    }
    followHash();
    window.addEventListener('hashchange', followHash);
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', followHash);
    };
  }, [router, locale]);
  return null;
}
