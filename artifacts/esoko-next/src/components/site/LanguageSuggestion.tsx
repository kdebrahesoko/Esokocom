'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { LOCALE_COOKIE, SUGGESTION_DISMISSED_KEY, type LocaleConfig } from '@/i18n/locales';
import { useAvailableLocales, useLocaleCode } from '@/i18n/I18nProvider';
import { localeHrefFor, switchToLocale } from './LanguageSwitcher';

/** Prompt text written in the suggested language itself; never machine-translated at runtime. */
const PROMPTS: Record<string, { message: string; action: string; dismiss: string }> = {
  en: { message: 'This page is available in English.', action: 'View in English', dismiss: 'Dismiss' },
  fr: { message: 'Cette page est disponible en français.', action: 'Voir en français', dismiss: 'Fermer' },
};

function preferredLocale(current: string, locales: LocaleConfig[]): string | null {
  const available = locales.map(l => l.code).filter(code => PROMPTS[code]);
  for (const tag of navigator.languages ?? [navigator.language]) {
    const base = tag.toLowerCase().split('-')[0];
    if (base === current) return null; // the visitor already reads a language they prefer
    if (available.includes(base)) return base;
  }
  return null;
}

/**
 * Suggests a language from the browser's settings in a small, dismissible prompt.
 * It never redirects. Hidden once the visitor has chosen a language or dismissed it.
 */
export function LanguageSuggestion() {
  const current = useLocaleCode();
  const locales = useAvailableLocales();
  const pathname = usePathname();
  const [suggested, setSuggested] = useState<string | null>(null);

  useEffect(() => {
    if (locales.length < 2) return;
    try {
      if (document.cookie.split('; ').some(c => c.startsWith(`${LOCALE_COOKIE}=`))) return;
      if (localStorage.getItem(SUGGESTION_DISMISSED_KEY)) return;
    } catch { return; }
    setSuggested(preferredLocale(current, locales));
  }, [current, locales]);

  if (!suggested) return null;
  const prompt = PROMPTS[suggested];
  const href = localeHrefFor(pathname, suggested);

  const dismiss = () => {
    try { localStorage.setItem(SUGGESTION_DISMISSED_KEY, '1'); } catch { /* storage unavailable */ }
    setSuggested(null);
  };

  return (
    <div
      role="region"
      aria-label={prompt.message}
      lang={suggested}
      translate="no"
      data-testid="language-suggestion"
      className="site-chrome fixed inset-x-4 top-20 z-40 mx-auto flex max-w-md items-center gap-2 rounded-2xl border border-border bg-white p-2 pl-4 text-sm text-foreground shadow-xl"
    >
      <p className="flex-1 py-2" translate="no">{prompt.message}</p>
      <a
        href={href}
        hrefLang={suggested}
        translate="no"
        onClick={event => { event.preventDefault(); switchToLocale(suggested, href); }}
        className="inline-flex min-h-11 items-center rounded-full bg-brand px-4 font-semibold text-white hover:bg-brand/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
      >
        {prompt.action}
      </a>
      <button
        type="button"
        onClick={dismiss}
        aria-label={prompt.dismiss}
        translate="no"
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
