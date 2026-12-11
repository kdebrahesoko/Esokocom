import { initRequestLocale } from "@/i18n/server";
import { localizeMetadata } from "@/i18n/metadata";
import type { LocaleParams } from "@/i18n/types";
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/page-metadata';
import { NEXT_BASE_PATH } from '@/lib/site-links';
import { CompanyPage } from '@/components/company/CompanyPage';
import '../home.css';
import './company.css';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await initRequestLocale(params);
  return localizeMetadata(pageMetadata(
    'About Esoko — Driving economic empowerment for rural Africa.',
    'Since 2008, Esoko has been building digital solutions that connect people, data and services to create meaningful impact across Africa.',
    '/company',
    `${NEXT_BASE_PATH}/site-assets/about-hero.jpg`,
  ), locale);
}

export default async function Page({ params }: LocaleParams) {
  await initRequestLocale(params);
  return <CompanyPage />;
}
