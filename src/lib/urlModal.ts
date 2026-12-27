"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { useRouter } from "next/navigation";

/**
 * Detail popups that own a real URL. A plain left-click on a card (a real
 * `<a href>` to the item's standalone page) opens the popup over the current
 * page and `history.pushState`s that same standalone URL; Back closes it,
 * Forward reopens it, and a refresh/shared link loads the full standalone
 * page from the server as before. Next's App Router (>= 14.1) syncs its
 * router state with native pushState, so usePathname() follows along.
 *
 * The entry carries a marker in history.state (merged with Next's own
 * internal keys by its pushState patch). DOC_ID ties a marker to this page
 * load: after a hard reload the server renders the standalone page, and a
 * stale marker from before the reload must not be treated as a popup.
 */
const DOC_ID = Math.random().toString(36).slice(2);
const STATE_KEY = "__urlModal";

interface UrlModalEntry {
  id: string;
  href: string;
  /** Path (+ search) of the page the popup was opened over. */
  base: string;
  doc: string;
}

export function readUrlModalEntry(): UrlModalEntry | null {
  if (typeof window === "undefined") return null;
  const entry = (window.history.state as Record<string, unknown> | null)?.[STATE_KEY] as UrlModalEntry | undefined;
  if (!entry || entry.doc !== DOC_ID || entry.href !== window.location.pathname) return null;
  return entry;
}

/** Path of the page underneath an open popup, so the route transition
 * wrapper keeps the page mounted while the address bar shows the item URL. */
export function urlModalBasePath(pathname: string): string {
  const entry = readUrlModalEntry();
  return entry && entry.href === pathname ? entry.base.split("?")[0] : pathname;
}

function isPlainClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    (!event.currentTarget.target || event.currentTarget.target === "_self")
  );
}

/**
 * State + history wiring for one grid of URL-backed popups.
 * `hrefFor(id)` must return exactly the item's standalone page path.
 */
export function useUrlModal(ids: string[], hrefFor: (id: string) => string, fallbackHref: string) {
  const router = useRouter();
  const [activeId, setActiveId] = useState<string | null>(null);
  const pushedRef = useRef(false);
  const closingRef = useRef(false);
  const lastIdRef = useRef<string | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const idsKey = ids.join("|");

  const entryForThisGrid = useCallback((): UrlModalEntry | null => {
    const entry = readUrlModalEntry();
    if (!entry || !idsKey.split("|").includes(entry.id) || hrefFor(entry.id) !== entry.href) return null;
    return entry;
  }, [idsKey, hrefFor]);

  useEffect(() => {
    // Arrived on a popup entry from another page via Back/Forward.
    const initial = entryForThisGrid();
    if (initial) {
      pushedRef.current = true;
      lastIdRef.current = initial.id;
      setActiveId(initial.id);
    }
    const onPopState = () => {
      closingRef.current = false;
      const entry = entryForThisGrid();
      if (entry) {
        pushedRef.current = true;
        lastIdRef.current = entry.id;
        setActiveId(entry.id);
      } else {
        pushedRef.current = false;
        setActiveId(null);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [entryForThisGrid]);

  /** onClick for the card's `<a>` — only a plain left-click (or Enter) opens
   * the popup; modified/middle clicks keep normal link behavior. */
  const onCardClick = useCallback(
    (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
      if (!isPlainClick(event)) return;
      event.preventDefault();
      triggerRef.current = event.currentTarget;
      const href = hrefFor(id);
      const base = window.location.pathname + window.location.search;
      window.history.pushState({ [STATE_KEY]: { id, href, base, doc: DOC_ID } satisfies UrlModalEntry }, "", href);
      pushedRef.current = true;
      closingRef.current = false;
      lastIdRef.current = id;
      setActiveId(id);
    },
    [hrefFor],
  );

  const close = useCallback(() => {
    if (closingRef.current) return; // e.g. Escape pressed twice before popstate
    if (pushedRef.current) {
      // popstate (above) clears activeId once the browser has gone back.
      closingRef.current = true;
      window.history.back();
    } else {
      setActiveId(null);
      router.replace(fallbackHref, { scroll: false });
    }
  }, [router, fallbackHref]);

  /** Element to refocus when the popup closes: the card that opened it, or
   * (popup restored via Back/Forward) the card linking to the same URL. */
  const returnFocus = useCallback((): HTMLElement | null => {
    if (triggerRef.current?.isConnected) return triggerRef.current;
    const id = lastIdRef.current;
    if (!id) return null;
    return document.querySelector<HTMLElement>(`a[href="${CSS.escape(hrefFor(id))}"]`);
  }, [hrefFor]);

  return { activeId, onCardClick, close, returnFocus };
}
