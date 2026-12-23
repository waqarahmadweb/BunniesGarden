'use client';

import { createContext, use } from 'react';
import type { SiteSettings } from '@/lib/settings';

const Context = createContext<SiteSettings | null>(null);

// Hands the contact details (from the database) to components in the browser.
export function SiteSettingsProvider({
  value,
  children,
}: {
  value: SiteSettings;
  children: React.ReactNode;
}) {
  return <Context value={value}>{children}</Context>;
}

export function useSiteSettings() {
  const value = use(Context);
  if (!value) throw new Error('useSiteSettings needs SiteSettingsProvider');
  return value;
}
