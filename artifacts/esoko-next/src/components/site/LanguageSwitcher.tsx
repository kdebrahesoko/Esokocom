'use client';

import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Globe2 } from 'lucide-react';
import { LOCALE_COOKIE, getLocale } from '@/i18n/locales';
import { localizePath, stripLocalePrefix } from '@/i18n/paths';
import { useAvailableLocales, useLocaleCode } from '@/i18n/I18nProvider';
import { NEXT_BASE_PATH } from '@/lib/site-links';

/** Remember an explicit language choice for a year. */
export function rememberLocale(code: string) {
  document.cookie = `${LOCALE_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`;
}

/** Same page in another language, keeping the query string and section anchor. */
export function switchToLocale(code: string, href: string) {
  rememberLocale(code);
  window.location.assign(href + window.location.search + window.location.hash);
}

export function localeHrefFor(pathname: string | null, code: string): string {
  const { path } = stripLocalePrefix(pathname || '/');
  return NEXT_BASE_PATH + localizePath(path, code);
}

/**
 * Navbar language menu. Lists only languages that are routable here: approved
 * languages everywhere, plus draft languages (labelled "Draft") on the development
 * preview. Hidden entirely while only one language is available.
 */
export function LanguageSwitcher({ id, className, isOpen, isScrolled, onToggle, onClose, compact = false }: {
  id: string;
  className?: string;
  isOpen: boolean;
  isScrolled: boolean;
  onToggle: () => void;
  onClose: () => void;
  compact?: boolean;
}) {
  const pathname = usePathname();
  const current = useLocaleCode();
  const locales = useAvailableLocales();
  if (locales.length < 2) return null;
  const currentConfig = getLocale(current);
  const menuId = `site-language-menu-${id}`;

  return (
    <div className={`relative${className ? ` ${className}` : ''}`}>
      <button
        type="button"
        data-menu-trigger
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-haspopup="true"
        onClick={onToggle}
        data-testid={`language-switcher-${id}`}
        className={`flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
          isScrolled
            ? isOpen ? 'text-brand bg-brand/5' : 'text-foreground/80 hover:text-brand hover:bg-brand/5'
            : isOpen ? 'text-white bg-white/15' : 'text-white/90 hover:text-white hover:bg-white/10'
        }`}
      >
        <Globe2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="sr-only">Language: </span>
        <span lang={current} translate="no" className={compact ? 'sr-only sm:not-sr-only' : undefined}>{currentConfig?.name ?? current}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 opacity-70 transition-transform duration-200 motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.15 }}
            id={menuId}
            className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-border bg-white p-2 shadow-2xl"
          >
            <ul className="flex flex-col" aria-label="Languages">
              {locales.map(locale => {
                const href = localeHrefFor(pathname, locale.code);
                const active = locale.code === current;
                return (
                  <li key={locale.code}>
                    <a
                      href={href}
                      hrefLang={locale.code}
                      lang={locale.code}
                      aria-current={active ? 'true' : undefined}
                      data-testid={`language-option-${locale.code}`}
                      onClick={event => {
                        event.preventDefault();
                        onClose();
                        if (active) { rememberLocale(locale.code); return; }
                        switchToLocale(locale.code, href);
                      }}
                      className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                        active ? 'bg-brand/5 font-semibold text-foreground' : 'text-foreground/80 hover:bg-brand/5 hover:text-brand'
                      }`}
                    >
                      <span className="flex-1" translate="no">{locale.name}</span>
                      {locale.status === 'draft' && (
                        <span lang="en" translate="no" className="rounded-full border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground">Draft</span>
                      )}
                      {active && <Check className="h-4 w-4 text-brand" aria-hidden="true" />}
                    </a>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
