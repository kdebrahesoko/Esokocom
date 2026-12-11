'use client';

import { createContext, use, useMemo, type ReactNode } from 'react';
import { I18nContext } from '@esoko/i18n-jsx';
import { localizeHref } from './paths';
import { DEFAULT_LOCALE, routableLocales, type LocaleConfig } from './locales';

/** Supplies the language, its catalog, and runtime-routable locales to Client Components. */
export function I18nProvider({ locale, catalog, availableLocales, children }: {
  locale: string;
  catalog: Record<string, string> | null;
  availableLocales?: LocaleConfig[];
  children: ReactNode;
}) {
  const value = useMemo(() => locale === DEFAULT_LOCALE ? null : {
    locale,
    catalog,
    localizeHref: (href: string) => localizeHref(href, locale),
  }, [locale, catalog]);
  const locales = useMemo(() => availableLocales ?? routableLocales(), [availableLocales]);
  return (
    <AvailableLocalesContext value={locales}>
      <LocaleCodeContext value={locale}>
        <I18nContext value={value}>{children}</I18nContext>
      </LocaleCodeContext>
    </AvailableLocalesContext>
  );
}

const LocaleCodeContext = createContext<string>(DEFAULT_LOCALE);
const AvailableLocalesContext = createContext<LocaleConfig[]>(routableLocales());

/** Current language code in Client Components ("en" by default). */
export function useLocaleCode(): string {
  return use(LocaleCodeContext);
}

/** Languages routable in the active runtime environment (QA/dev include draft locales). */
export function useAvailableLocales(): LocaleConfig[] {
  return use(AvailableLocalesContext);
}
