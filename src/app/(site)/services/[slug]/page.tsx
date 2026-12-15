import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetailContent } from "./ServiceDetailContent";
import { getServiceBySlug } from "@/server/repositories/content";
import { getSiteSettings } from "@/server/repositories/settings";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildWebPageSchema, buildBreadcrumbSchema } from "@/lib/seo/schema";
import { breadcrumbItems } from "@/lib/seo/pageRegistry";
import { JsonLd } from "@/components/seo/JsonLd";

const LANG = "en" as const;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const [service, settings] = await Promise.all([getServiceBySlug(slug), getSiteSettings()]);
  if (!service) return {};
  const path = `/services/${slug}`;
  return buildPageMetadata({
    lang: LANG,
    path,
    fallbackTitle: service.en.title,
    fallbackDescription: service.en.shortDescription || service.en.description,
    settings,
    seoTitleEn: service.seoTitleEn,
    seoTitleAr: service.seoTitleAr,
    seoDescriptionEn: service.seoDescriptionEn,
    seoDescriptionAr: service.seoDescriptionAr,
    ogImageUrl: service.image || undefined,
  });
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  const path = `/services/${slug}`;

  return (
    <>
      <JsonLd
        data={buildWebPageSchema({
          path,
          lang: LANG,
          name: service.en.title,
          description: service.en.shortDescription || service.en.description,
        })}
      />
      <JsonLd
        data={buildBreadcrumbSchema([
          ...breadcrumbItems("services", LANG),
          { name: service.en.title, path },
        ])}
      />
      <ServiceDetailContent service={service} />
    </>
  );
}
