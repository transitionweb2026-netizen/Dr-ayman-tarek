import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VideoDetailContent } from "./VideoDetailContent";
import { getVideoBySlug } from "@/server/repositories/content";
import { getSiteSettings } from "@/server/repositories/settings";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildWebPageSchema, buildBreadcrumbSchema, buildVideoObjectSchema } from "@/lib/seo/schema";
import { breadcrumbItems } from "@/lib/seo/pageRegistry";
import { JsonLd } from "@/components/seo/JsonLd";

const LANG = "en" as const;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const [video, settings] = await Promise.all([getVideoBySlug(slug), getSiteSettings()]);
  if (!video) return {};
  const path = `/videos/${slug}`;
  return buildPageMetadata({
    lang: LANG,
    path,
    fallbackTitle: video.en.title,
    fallbackDescription: video.en.shortDescription || video.en.description,
    settings,
    ogImageUrl: video.thumbnail || undefined,
  });
}

export default async function VideoDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const video = await getVideoBySlug(slug);
  if (!video) notFound();

  const path = `/videos/${slug}`;

  return (
    <>
      <JsonLd
        data={buildWebPageSchema({
          path,
          lang: LANG,
          name: video.en.title,
          description: video.en.shortDescription || video.en.description,
        })}
      />
      <JsonLd
        data={buildBreadcrumbSchema([
          ...breadcrumbItems("videos", LANG),
          { name: video.en.title, path },
        ])}
      />
      <JsonLd
        data={buildVideoObjectSchema({
          name: video.en.title,
          description: video.en.shortDescription || video.en.description,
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
