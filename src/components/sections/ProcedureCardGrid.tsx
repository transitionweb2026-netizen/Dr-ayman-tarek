"use client";

import { useId, useState, type MouseEventHandler, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Stagger, StaggerChild } from "@/components/motion/Stagger";
import { useLanguage } from "@/i18n/LanguageProvider";

export interface ProcedureCardItem {
  id: string;
  title: string;
  shortDescription: string;
  description: string;
  image: string;
}

function CardInner({ item }: { item: ProcedureCardItem }) {
  return (
    <>
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={item.image}
          alt={item.title}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/10 to-transparent" />
      </div>
      <div className="flex flex-col p-6">
        <h3 className="mb-2 text-card-title text-white">{item.title}</h3>
        <p className="mb-4 text-body text-on-surface-variant">{item.shortDescription}</p>
        {/* Keeps its own invert-on-hover (icon flips to dark once the badge
            hover-fills solid) so color is inherited, not forced by NeonIcon —
            same reasoning as the specialties hex badges. */}
        <span className="flex h-10 w-10 items-center justify-center self-start rounded-full border border-neon-border bg-neon-container text-neon shadow-neon-rest transition-all duration-300 ease-premium group-hover:translate-x-1 group-hover:scale-[1.08] group-hover:bg-neon group-hover:text-background group-hover:shadow-neon-hover rtl:group-hover:-translate-x-1">
          <span className="material-symbols-outlined text-xl [filter:drop-shadow(0_0_4px_rgba(192,38,255,.55))] group-hover:![filter:none] rtl:-scale-x-100">
            arrow_outward
          </span>
        </span>
      </div>
    </>
  );
}

/** Renders as a real `<Link>` to `href` when given (so the browser has a
 * real crawlable/indexable URL for this item — see ProcedureCardGrid's
 * `detailHrefBase`), otherwise falls back to the original client-only
 * modal-opening `<button>` behavior unchanged. */
function ProcedureCard({
  item,
  href,
  onSelect,
  onLinkClick,
}: {
  item: ProcedureCardItem;
  href?: string;
  onSelect: () => void;
  onLinkClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <GlassCard as="article" radius="2xl" className="group flex flex-col overflow-hidden text-left rtl:text-right">
      {href ? (
        <Link href={href} onClick={onLinkClick} className="flex flex-col text-left rtl:text-right">
          <CardInner item={item} />
        </Link>
      ) : (
        <button type="button" onClick={onSelect} className="flex flex-col text-left rtl:text-right">
          <CardInner item={item} />
        </button>
      )}
    </GlassCard>
  );
}

interface ProcedureCardGridProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  items: ProcedureCardItem[];
  /** Anchor id on the section (ServicesGrid uses "services"). */
  sectionId?: string;
  /** Extra breathing room above the grid — ServicesGrid needs it directly under the hero; sections following another content block don't. */
  topPadding?: boolean;
  /** When set, each card becomes a real `<Link href="{detailHrefBase}/{item.id}">`
   * to a real indexable detail route instead of opening the client-only
   * modal below — the modal (and its JS-only detail text) is skipped
   * entirely in that case. Leave unset to keep the original modal-only
   * behavior exactly as it was (e.g. the Technical Specialties grid, which
   * has no detail route of its own). */
  detailHrefBase?: string;
  /** With detailHrefBase: intercepts a plain click on a card link (e.g. to
   * open the item in a URL-backed popup instead of navigating). */
  onCardClick?: (id: string) => MouseEventHandler<HTMLAnchorElement>;
  /** Rendered after the grid (e.g. that popup). */
  children?: ReactNode;
}

/**
 * The single premium card-grid + detail-modal used everywhere a clickable
 * procedure/specialty list appears (Services, Technical Specialties, …).
 * Card and modal markup live here once — every consumer just supplies data.
 */
export function ProcedureCardGrid({
  eyebrow,
  title,
  subtitle,
  items,
  sectionId,
  topPadding = false,
  detailHrefBase,
  onCardClick,
  children,
}: ProcedureCardGridProps) {
  const { t, contact } = useLanguage();
  const titleId = useId();
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = detailHrefBase ? null : (items.find((item) => item.id === activeId) ?? null);

  return (
    <section
      className={cn(
        "mx-auto max-w-container-max px-margin-mobile pb-section-gap-sm md:px-margin-desktop",
        topPadding && "pt-section-gap-sm",
      )}
      id={sectionId}
    >
      <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
      <Stagger className="grid grid-cols-1 items-start gap-gutter sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <StaggerChild key={item.id}>
            <ProcedureCard
              item={item}
              href={detailHrefBase ? `${detailHrefBase}/${item.id}` : undefined}
              onSelect={() => setActiveId(item.id)}
              onLinkClick={detailHrefBase && onCardClick ? onCardClick(item.id) : undefined}
            />
          </StaggerChild>
        ))}
      </Stagger>

      {!detailHrefBase && (
        <Modal open={!!active} onClose={() => setActiveId(null)} labelledBy={titleId}>
          {active && (
            <>
              <div className="relative h-56 w-full md:h-64">
                <Image src={active.image} alt={active.title} fill sizes="(min-width: 700px) 672px, 100vw" className="object-cover" />
              </div>
              <div className="space-y-6 p-8">
                <h2 id={titleId} className="text-section-title text-white">{active.title}</h2>
                <p className="text-body-lg text-on-surface-variant">{active.description}</p>

                <Button href={contact.bookingHref} className="w-full">{t("common.bookAppointment")}</Button>
              </div>
            </>
          )}
        </Modal>
      )}
      {children}
    </section>
  );
}
