'use client';

import { createContext, use, useMemo, type ReactNode } from 'react';
import { I18nContext } from '@esoko/i18n-jsx';
import { localizeHref } from './paths';
import { DEFAULT_LOCALE } from './locales';

/** Supplies the language and its catalog to Client Components. English passes null (no change). */
export function I18nProvider({ locale, catalog, children }: {
  locale: string;
  catalog: Record<string, string> | null;
  children: ReactNode;
}) {
  const value = useMemo(() => locale === DEFAULT_LOCALE ? null : {
    locale,
    catalog,
    localizeHref: (href: string) => localizeHref(href, locale),
  }, [locale, catalog]);
  return <LocaleCodeContext value={locale}><I18nContext value={value}>{children}</I18nContext></LocaleCodeContext>;
}

const LocaleCodeContext = createContext<string>(DEFAULT_LOCALE);

/** Current language code in Client Components ("en" by default). */
export function useLocaleCode(): string {
  return use(LocaleCodeContext);
}
