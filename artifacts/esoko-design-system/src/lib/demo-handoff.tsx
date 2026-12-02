/** @jsxImportSource react */
'use client';
import { createContext, useContext, type ReactNode } from 'react';
const Context = createContext<null | (() => void)>(null);
/** App routing remains app-owned. No default navigation or API submission. */
export function DemoHandoffProvider({ onOpen, children }: { onOpen: () => void; children: ReactNode }) {
  return <Context.Provider value={onOpen}>{children}</Context.Provider>;
}
export function useBookDemo() {
  const open = useContext(Context);
  if (!open) throw new Error('WorkWithEsokoButton requires DemoHandoffProvider with an explicit onOpen callback.');
  return { isOpen: false, open, close: () => {} };
}
