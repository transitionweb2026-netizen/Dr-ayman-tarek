"use client";

import { useCallback, useId } from "react";
import { ProcedureCardGrid, type ProcedureCardItem } from "@/components/sections/ProcedureCardGrid";
import { Modal } from "@/components/ui/Modal";
import { ServiceDetailModalBody } from "@/app/(site)/services/[slug]/ServiceDetailContent";
import { useLanguage } from "@/i18n/LanguageProvider";
import { localizedHref } from "@/lib/localizedHref";
import { useUrlModal } from "@/lib/urlModal";
import type { BilingualService } from "@/server/repositories/content";

interface ServicesGridProps {
  services: BilingualService[];
  eyebrowOverride?: string;
  titleOverride?: string;
  subtitleOverride?: string;
}

/** Each card is a real link to /services/[slug] (crawlable, ctrl/middle-
 * click open the page); a plain click opens the same detail content in a
 * popup that carries that URL (see lib/urlModal.ts). */
export function ServicesGrid({ services, eyebrowOverride, titleOverride, subtitleOverride }: ServicesGridProps) {
  const { language, t } = useLanguage();
  const titleId = useId();
  const listingHref = localizedHref("/services", language);
  const hrefFor = useCallback((slug: string) => `${listingHref}/${slug}`, [listingHref]);
  const { activeId, onCardClick, close, returnFocus } = useUrlModal(
    services.map((s) => s.slug),
    hrefFor,
    listingHref,
  );
  const active = services.find((s) => s.slug === activeId) ?? null;

  const items: ProcedureCardItem[] = services.map((s) => {
    const copy = language === "ar" ? s.ar : s.en;
    return {
      id: s.slug,
      title: copy.title,
      shortDescription: copy.shortDescription,
      description: copy.description,
      image: s.image,
    };
  });

  return (
    <ProcedureCardGrid
      eyebrow={eyebrowOverride ?? t("services.grid.eyebrow")}
      title={titleOverride ?? t("services.grid.title")}
      subtitle={subtitleOverride ?? t("services.grid.subtitle")}
      items={items}
      sectionId="services"
      topPadding
      detailHrefBase={listingHref}
      onCardClick={onCardClick}
    >
      <Modal open={!!active} onClose={close} labelledBy={titleId} returnFocus={returnFocus}>
        {active && <ServiceDetailModalBody service={active} titleId={titleId} />}
      </Modal>
    </ProcedureCardGrid>
  );
}
