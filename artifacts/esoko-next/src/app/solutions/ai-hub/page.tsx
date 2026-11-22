import type { Metadata } from 'next';
import { AiHubPage } from '@/components/offering/ai-hub/AiHubPage';
import { AI_HUB_TITLE, AI_HUB_DESCRIPTION } from '@/components/offering/ai-hub/ai-hub-content';
import { pageMetadata } from '@/lib/page-metadata';
import '../../home.css';

export function generateMetadata(): Metadata {
  return pageMetadata(AI_HUB_TITLE, AI_HUB_DESCRIPTION, '/solutions/ai-hub');
}

export default function Page() {
  return <AiHubPage />;
}
