import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { initRequestLocale } from "@/i18n/server";
import { localizeMetadata } from "@/i18n/metadata";
import { pageMetadata } from "@/lib/page-metadata";
import {
  LEARN_MATERIALS,
  getLearnMaterialBySlug,
  getRelatedLearnMaterials,
} from "@/data/learn-materials";
import { LearnDetailView } from "@/components/resources/learn/LearnDetailView";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return LEARN_MATERIALS.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await initRequestLocale(params);
  const { slug } = await params;
  const material = getLearnMaterialBySlug(slug);
  if (!material) notFound();
  return localizeMetadata(
    pageMetadata(
      `${material.title} | Esoko Learn`,
      material.summary,
      `/resources/learn/${material.slug}`,
      material.image,
    ),
    locale,
  );
}

export default async function LearnDetailPage({ params }: Props) {
  await initRequestLocale(params);
  const { slug } = await params;
  const material = getLearnMaterialBySlug(slug);
  if (!material) notFound();
  const related = getRelatedLearnMaterials(material, 3);
  return <LearnDetailView material={material} related={related} />;
}
