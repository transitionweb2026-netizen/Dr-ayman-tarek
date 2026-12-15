"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { GlowOrb } from "@/components/decor/GlowOrb";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { NeonIcon } from "@/components/ui/NeonIcon";
import { Reveal } from "@/components/motion/Reveal";
import { useLanguage } from "@/i18n/LanguageProvider";
import { localizedHref } from "@/lib/localizedHref";
import { toYouTubeEmbedUrl } from "@/lib/youtube";
import type { BilingualVideo } from "@/server/repositories/content";

/** Single-video reading/watch layout for /videos/[slug] (and
 * /ar/videos/[slug]) — the real indexable route for a video that used to
 * only be playable inside the client-only lightbox (VideoPlayerModal,
 * which still backs the homepage's featured preview strip). The actual
 * <video>/<iframe> element is a plain element here (not gated behind a
 * "playing" useState like the lightbox), so its src reaches server HTML. */
export function VideoDetailContent({ video }: { video: BilingualVideo }) {
  const { t, language, contact } = useLanguage();
  const copy = language === "ar" ? video.ar : video.en;
  const backHref = localizedHref("/videos", language);
  const embedUrl = toYouTubeEmbedUrl(video.youtubeUrl);
  const hasPlayableVideo = Boolean(video.videoUrl) || Boolean(embedUrl);
  const [shareConfirmed, setShareConfirmed] = useState(false);

  async function handleShare() {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share) {
      try {
        await navigator.share({ title: copy.title, url: shareUrl });
      } catch {
        /* user cancelled — no-op */
      }
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      setShareConfirmed(true);
      window.setTimeout(() => setShareConfirmed(false), 2500);
    }
  }

  return (
    <>
      <section className="relative overflow-hidden pt-28 pb-16">
        <div className="absolute inset-0 z-0 bg-gradient-to-br from-surface-container-lowest via-background to-[#150a24]" />
        <GlowOrb className="z-[1] -left-40 -top-32 h-[480px] w-[480px]" />
        <GlowOrb className="z-[1] -right-24 bottom-0 h-[400px] w-[400px]" color="tertiary" />
        <div className="dot-grid pointer-events-none absolute inset-0 z-[1] opacity-[0.05]" />

        <div className="relative z-10 mx-auto max-w-3xl px-margin-mobile md:px-8">
          <Reveal>
            <Link
              href={backHref}
              className="mb-8 inline-flex items-center gap-2 text-small text-on-surface-variant transition-colors hover:text-primary"
            >
              <NeonIcon name="arrow_back" className="text-base rtl:-scale-x-100" />
              {t("common.backToVideos")}
            </Link>
          </Reveal>
          <Reveal delay={0.05}>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              {copy.category && (
                <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-small text-primary">{copy.category}</span>
              )}
              {copy.date && <span className="text-small text-on-surface-variant">{copy.date}</span>}
              {video.duration && (
                <>
                  <span className="text-small text-on-surface-variant">•</span>
                  <span className="text-small text-on-surface-variant">{video.duration}</span>
                </>
              )}
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="mb-6 text-hero text-white">{copy.title}</h1>
          </Reveal>
        </div>
      </section>

      <div className="mx-auto mb-14 max-w-xl px-margin-mobile md:px-8">
        <Reveal>
          <div className="relative mx-auto aspect-[9/16] w-full max-w-[360px] overflow-hidden rounded-[28px] border border-primary/10 shadow-glow-lg">
            {video.videoUrl ? (
              <video src={video.videoUrl} controls playsInline poster={video.thumbnail} className="h-full w-full object-cover" />
            ) : embedUrl ? (
              <iframe
                src={embedUrl}
                title={copy.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            ) : (
              <>
                <Image src={video.thumbnail} alt={copy.title} fill sizes="360px" className="object-cover" />
                <div className="absolute inset-0 flex items-center justify-center bg-background/50">
                  {video.youtubeUrl ? (
                    <a
                      href={video.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t("common.watchOnYoutube")}
                      className="icon-badge-neon relative z-10 flex h-20 w-20 items-center justify-center rounded-full"
                    >
                      <NeonIcon name="play_arrow" filled neon={false} className="text-4xl text-white" />
                    </a>
                  ) : (
                    // No video source configured in the CMS at all — disable
                    // gracefully instead of rendering a link to nowhere.
                    <span
                      aria-label={t("common.comingSoon")}
                      role="img"
                      className="icon-badge-neon relative z-10 flex h-20 w-20 cursor-not-allowed items-center justify-center rounded-full opacity-40"
                    >
                      <NeonIcon name="play_arrow" filled neon={false} className="text-4xl text-white" />
                    </span>
                  )}
                </div>
              </>
            )}
          </div>
        </Reveal>
      </div>

      <section className="mx-auto mb-section-gap max-w-3xl px-margin-mobile md:px-8">
        <Reveal>
          <GlassCard as="article" radius="3xl" interactive={false} className="space-y-6 p-margin-mobile md:p-10">
            <p className="text-body-lg text-on-surface-variant">{copy.description || copy.shortDescription}</p>
            <div className="flex flex-wrap gap-3">
              <Button href={contact.bookingHref} className="min-w-[180px] flex-1">{t("common.bookAppointment")}</Button>
              <Button variant="ghost" onClick={handleShare} icon={<NeonIcon name="share" className="text-xl" />}>
                {t("common.share")}
              </Button>
            </div>
            {shareConfirmed && <p className="text-center text-small text-primary">{t("common.linkCopied")}</p>}
            {!hasPlayableVideo && (
              <p className="text-center text-small text-on-surface-variant">{t("common.comingSoon")}</p>
            )}
          </GlassCard>
        </Reveal>
      </section>
    </>
  );
}
