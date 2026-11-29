'use client';

import NextLink from 'next/link';
import type { ComponentProps } from 'react';
import { localizePath } from './paths';
import { useLocaleCode } from './I18nProvider';

/** next/link that keeps the visitor in their current language. Takes basePath-free paths, like next/link. */
export default function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  const locale = useLocaleCode();
  const target = typeof href === 'string' ? localizePath(href, locale) : href;
  return <NextLink href={target} {...props} />;
}
