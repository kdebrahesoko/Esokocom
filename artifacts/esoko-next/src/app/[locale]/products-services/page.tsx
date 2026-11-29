import { initRequestLocale } from "@/i18n/server";
import { localizeMetadata } from "@/i18n/metadata";
import type { LocaleParams } from "@/i18n/types";
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/page-metadata';
import { ProductsServicesPage } from '@/components/offering/ProductsServicesPage';
import { PRODUCTS_SERVICES_TITLE, PRODUCTS_SERVICES_DESCRIPTION, PRODUCTS_HERO_DISPLAY_IMAGE } from '@/data/products-services';
import '../home.css';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await initRequestLocale(params);
  return localizeMetadata(pageMetadata(PRODUCTS_SERVICES_TITLE, PRODUCTS_SERVICES_DESCRIPTION, '/products-services', PRODUCTS_HERO_DISPLAY_IMAGE), locale);
}

export default async function Page({ params }: LocaleParams) {
  await initRequestLocale(params);
  return <ProductsServicesPage />;
}
