/** @jsxImportSource react */
'use client';
import type { ReactNode } from 'react';
import { useBookDemo } from '../../lib/demo-handoff';
export function ScrollToButton({ target, className, children, testId }: { target: string; className?: string; children: ReactNode; testId?: string }) {
  return <button type="button" data-testid={testId} className={className}
    onClick={() => document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' })}>{children}</button>;
}
export function WorkWithEsokoButton({ className, children, testId }: { className?: string; children: ReactNode; testId?: string }) {
  const { open } = useBookDemo();
  return <button type="button" onClick={open} data-testid={testId} className={className}>{children}</button>;
}
