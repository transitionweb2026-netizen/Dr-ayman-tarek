"use client";

import { AnimatePresence, motion } from "framer-motion";
import { type ReactNode, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { NeonIcon } from "@/components/ui/NeonIcon";
import { useLanguage } from "@/i18n/LanguageProvider";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  /** id of the element holding the dialog's title (aria-labelledby). */
  labelledBy?: string;
  /** Accessible name when the dialog has no visible title. */
  ariaLabel?: string;
  /** Element to refocus on close; defaults to whatever had focus on open. */
  returnFocus?: () => HTMLElement | null;
}

const FOCUSABLE =
  'a[href], area[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, video[controls], [tabindex]:not([tabindex="-1"])';

/**
 * Shared glassmorphism modal shell (service, specialty and video popups).
 * A real dialog: role="dialog" + aria-modal, focus moves inside on open and
 * is trapped there, Esc / backdrop / close button close it, focus returns
 * to the element that opened it, and body scroll is locked while open.
 * Full-height sheet on small screens, centered card from sm up.
 */
export function Modal({ open, onClose, children, className, labelledBy, ariaLabel, returnFocus }: ModalProps) {
  const { t } = useLanguage();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  const returnFocusRef = useRef(returnFocus);
  onCloseRef.current = onClose;
  returnFocusRef.current = returnFocus;

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const scrollbarGap = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbarGap > 0) document.body.style.paddingInlineEnd = `${scrollbarGap}px`;
    const focusTimer = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 0);

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (!panelRef.current.contains(active)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = "";
      document.body.style.paddingInlineEnd = "";
      document.removeEventListener("keydown", handleKey);
      const target = returnFocusRef.current?.() ?? previouslyFocused;
      if (target?.isConnected) target.focus({ preventScroll: true });
    };
  }, [open]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-stretch justify-center sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div
            className="absolute inset-0 bg-[rgba(4,2,9,0.75)] backdrop-blur-[10px]"
            onClick={() => onCloseRef.current()}
            aria-hidden
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            aria-label={labelledBy ? undefined : ariaLabel}
            className={cn(
              "glass relative h-full w-full max-w-2xl overflow-y-auto overscroll-contain border-primary/20 shadow-glow-lg sm:h-auto sm:max-h-[85vh] sm:rounded-[32px]",
              className,
            )}
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Zero-height sticky rail keeps the close button in view while a
                long popup scrolls, without taking any layout space. */}
            <div className="sticky top-0 z-10 h-0">
              <button
                ref={closeRef}
                type="button"
                aria-label={t("modal.close")}
                onClick={() => onCloseRef.current()}
                className="icon-badge-neon absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-full rtl:left-4 rtl:right-auto"
              >
                <NeonIcon name="close" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
