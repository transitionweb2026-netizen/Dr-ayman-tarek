"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { GlowOrb } from "@/components/decor/GlowOrb";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { NeonIcon } from "@/components/ui/NeonIcon";
import { Reveal } from "@/components/motion/Reveal";
import { useLanguage } from "@/i18n/LanguageProvider";
import { localizedHref } from "@/lib/localizedHref";
import type { BilingualService } from "@/server/repositories/content";

/** Single-service reading layout for /services/[slug] (and /ar/services/[slug])
 * — composes the same primitives BlogPostDetail uses for its own detail
 * route. Renders the exact same title/description/recovery/duration/
 * benefits/process text already fetched by getServices() for the grid +
 * modal on /services; this route exists so that text reaches server HTML
 * instead of only the client-only modal it used to be trapped in. */
export function ServiceDetailContent({ service }: { service: BilingualService }) {
  const { t, language, contact } = useLanguage();
  const copy = language === "ar" ? service.ar : service.en;
  const backHref = localizedHref("/services", language);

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
              {t("common.backToServices")}
            </Link>
          </Reveal>
          <Reveal delay={0.05}>
            <ServiceMetaBadges copy={copy} />
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="mb-6 text-hero text-white">{copy.title}</h1>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="text-body-lg text-on-surface-variant">{copy.shortDescription}</p>
          </Reveal>
        </div>
      </section>

      {service.image && (
        <div className="mx-auto mb-14 max-w-4xl px-margin-mobile md:px-8">
          <Reveal>
            <div className="relative aspect-[16/9] overflow-hidden rounded-[28px] border border-primary/10 shadow-glow-lg">
              <Image src={service.image} alt={copy.title} fill sizes="(min-width: 1024px) 896px, 100vw" className="object-cover" priority />
            </div>
          </Reveal>
        </div>
      )}

      <section className="mx-auto mb-section-gap max-w-3xl space-y-8 px-margin-mobile md:px-8">
        <ServiceDetailCards copy={copy} animate headingLevel={2} />

        <Reveal delay={0.15}>
          <Button href={contact.bookingHref} className="w-full">{t("common.bookAppointment")}</Button>
        </Reveal>
      </section>
    </>
  );
}

type ServiceCopy = BilingualService["en"];

function MaybeReveal({ animate, delay, children }: { animate: boolean; delay: number; children: ReactNode }) {
  return animate ? <Reveal delay={delay}>{children}</Reveal> : <>{children}</>;
}

function ServiceMetaBadges({ copy }: { copy: ServiceCopy }) {
  const { t } = useLanguage();
  if (!copy.duration && !copy.recovery) return null;
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      {copy.duration && (
        <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-small text-primary">
          {t("common.procedureDuration")}: {copy.duration}
        </span>
      )}
      {copy.recovery && (
        <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-small text-primary">
          {t("common.recoveryTime")}: {copy.recovery}
        </span>
      )}
    </div>
  );
}

/** Description / benefits / steps cards — shared by the standalone page
 * and the popup so both show exactly the same content. */
function ServiceDetailCards({ copy, animate, headingLevel }: { copy: ServiceCopy; animate: boolean; headingLevel: 2 | 3 }) {
  const { t } = useLanguage();
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <>
      {copy.description && (
        <MaybeReveal animate={animate} delay={0}>
          <GlassCard as="article" radius="3xl" interactive={false} className="p-margin-mobile md:p-10">
            <p className="text-body text-on-surface-variant">{copy.description}</p>
          </GlassCard>
        </MaybeReveal>
      )}

      {copy.benefits.length > 0 && (
        <MaybeReveal animate={animate} delay={0.05}>
          <GlassCard as="article" radius="3xl" interactive={false} className="p-margin-mobile md:p-10">
            <Heading className="mb-4 text-card-title text-white">{t("common.benefits")}</Heading>
            <ul className="space-y-3">
              {copy.benefits.map((benefit, index) => (
                <li key={index} className="flex items-start gap-3 text-body text-on-surface-variant">
                  <NeonIcon name="check_circle" className="mt-0.5 shrink-0 text-lg text-primary" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </GlassCard>
        </MaybeReveal>
      )}

      {copy.process.length > 0 && (
        <MaybeReveal animate={animate} delay={0.1}>
          <GlassCard as="article" radius="3xl" interactive={false} className="p-margin-mobile md:p-10">
            <Heading className="mb-4 text-card-title text-white">{t("common.procedureSteps")}</Heading>
            <ol className="space-y-3">
              {copy.process.map((step, index) => (
                <li key={index} className="flex items-start gap-3 text-body text-on-surface-variant">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-small font-bold text-primary">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </GlassCard>
        </MaybeReveal>
      )}
    </>
  );
}

/** The same detail content as the standalone /services/[slug] page, laid
 * out for the popup opened from a service card (see ServicesGrid). The
 * title is an <h2> (the page underneath keeps its own single <h1>) and is
 * the dialog's accessible name via `titleId`. */
export function ServiceDetailModalBody({ service, titleId }: { service: BilingualService; titleId: string }) {
  const { t, language, contact } = useLanguage();
  const copy = language === "ar" ? service.ar : service.en;

  return (
    <>
      {service.image && (
        <div className="relative h-56 w-full md:h-64">
          <Image src={service.image} alt={copy.title} fill sizes="(min-width: 700px) 672px, 100vw" className="object-cover" />
        </div>
      )}
      <div className="space-y-6 p-margin-mobile pt-8 md:p-8">
        <div>
          <ServiceMetaBadges copy={copy} />
          <h2 id={titleId} className="mb-4 text-section-title text-white">
            {copy.title}
          </h2>
          {copy.shortDescription && <p className="text-body-lg text-on-surface-variant">{copy.shortDescription}</p>}
        </div>
        <ServiceDetailCards copy={copy} animate={false} headingLevel={3} />
        <Button href={contact.bookingHref} className="w-full">{t("common.bookAppointment")}</Button>
      </div>
    </>
  );
}
