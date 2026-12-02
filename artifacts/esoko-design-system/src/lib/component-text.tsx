/** @jsxImportSource react */
'use client';
import { createContext, useContext, type ReactNode } from 'react';
const Context = createContext<(text: string) => string>(text => text);
/** Consumers own their catalog. Without a provider source English is unchanged. */
export function ComponentTextProvider({ translate, children }: { translate: (text: string) => string; children: ReactNode }) {
  return <Context.Provider value={translate}>{children}</Context.Provider>;
}
export function useComponentText() {
  return useContext(Context);
}
