"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { urlModalBasePath } from "@/lib/urlModal";

/** Soft cross-fade + slide between routes, keyed by pathname. While a
 * URL-backed popup is open (see lib/urlModal.ts) the address bar shows the
 * item's URL but the page underneath must stay mounted, so the key is the
 * path of that underlying page. */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = urlModalBasePath(usePathname());

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
