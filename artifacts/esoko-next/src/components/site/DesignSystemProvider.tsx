'use client';
import { useCallback, useContext, type ReactNode } from 'react';
import { I18nContext } from '@esoko/i18n-jsx';
import { translateText } from '@esoko/i18n-jsx/core';
import { DemoHandoffProvider } from '@workspace/esoko-design-system/lib/demo-handoff';
import { ComponentTextProvider } from '@workspace/esoko-design-system/lib/component-text';
import { openBookDemoHandoff } from '@/components/home/BookDemoContext';

/** Catalogs and locale-aware navigation stay owned by the application. */
export function DesignSystemProvider({ children }: { children: ReactNode }) {
  const i18n = useContext(I18nContext);
  const translate = useCallback((text: string) => translateText(i18n?.catalog ?? null, text), [i18n]);
  return <ComponentTextProvider translate={translate}>
    <DemoHandoffProvider onOpen={openBookDemoHandoff}>{children}</DemoHandoffProvider>
  </ComponentTextProvider>;
}
