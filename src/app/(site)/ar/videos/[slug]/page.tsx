import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VideoDetailContent } from "../../../videos/[slug]/VideoDetailContent";
import { getVideoBySlug } from "@/server/repositories/content";
import { getSiteSettings } from "@/server/repositories/settings";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildWebPageSchema, buildBreadcrumbSchema, buildVideoObjectSchema } from "@/lib/seo/schema";
import { breadcrumbItems } from "@/lib/seo/pageRegistry";
import { JsonLd } from "@/components/seo/JsonLd";

const LANG = "ar" as const;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const [video, settings] = await Promise.all([getVideoBySlug(slug), getSiteSettings()]);
  if (!video) return {};
  const path = `/ar/videos/${slug}`;
  return buildPageMetadata({
    lang: LANG,
    path,
    fallbackTitle: video.ar.title,
    fallbackDescription: video.ar.shortDescription || video.ar.description,
    settings,
    ogImageUrl: video.thumbnail || undefined,
  });
}

export default async function VideoDetailPageArabic({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const video = await getVideoBySlug(slug);
  if (!video) notFound();

  const path = `/ar/videos/${slug}`;

  return (
    <>
      <JsonLd
        data={buildWebPageSchema({
          path,
          lang: LANG,
          name: video.ar.title,
          description: video.ar.shortDescription || video.ar.description,
        })}
      />
      <JsonLd
        data={buildBreadcrumbSchema([
          ...breadcrumbItems("videos", LANG),
          { name: video.ar.title, path },
        ])}
      />
      <JsonLd
        data={buildVideoObjectSchema({
          name: video.ar.title,
          description: video.ar.shortDescription || video.ar.description,
          thumbnailUrl: video.thumbnail,
          uploadDate: video.publishedAtIso,
          duration: video.duration,
          embedUrl: video.youtubeUrl,
          contentUrl: video.videoUrl,
        })}
      />
      <VideoDetailContent video={video} />
    </>
  );
}
