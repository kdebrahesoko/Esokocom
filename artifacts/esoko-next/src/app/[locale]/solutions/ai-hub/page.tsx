import { initRequestLocale } from "@/i18n/server";
import { localizeMetadata } from "@/i18n/metadata";
import type { LocaleParams } from "@/i18n/types";
import type { Metadata } from 'next';
import { AiHubPage } from '@/components/offering/ai-hub/AiHubPage';
import { AI_HUB_TITLE, AI_HUB_DESCRIPTION } from '@/components/offering/ai-hub/ai-hub-content';
import { pageMetadata } from '@/lib/page-metadata';
import '../../home.css';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await initRequestLocale(params);
  return localizeMetadata(pageMetadata(AI_HUB_TITLE, AI_HUB_DESCRIPTION, '/solutions/ai-hub'), locale);
}

export default async function Page({ params }: LocaleParams) {
  await initRequestLocale(params);
  return <AiHubPage />;
}
