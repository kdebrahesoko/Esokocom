import { initRequestLocale } from "@/i18n/server";
import { localizeMetadata } from "@/i18n/metadata";
import type { LocaleParams } from "@/i18n/types";
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/page-metadata';
import { PricingPage } from '@/components/offering/PricingPage';
import { TITLE, DESC } from '@/data/pricing';
import '../home.css';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await initRequestLocale(params);
  return localizeMetadata(pageMetadata(TITLE, DESC, '/pricing'), locale);
}

export default async function Page({ params }: LocaleParams) {
  await initRequestLocale(params);
  return <PricingPage />;
}
