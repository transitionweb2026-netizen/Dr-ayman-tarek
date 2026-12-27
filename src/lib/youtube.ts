/** Accepts watch/short/embed URL shapes and returns a privacy-enhanced
 * (youtube-nocookie.com) embed URL, or null if the stored value isn't a
 * recognizable YouTube URL (CMS free-text field — never assume it's
 * well-formed). `autoplay` only for players created by a click (the
 * lightbox), never for one that is in the page on load. */
export function toYouTubeEmbedUrl(url: string, { autoplay = false }: { autoplay?: boolean } = {}): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    let id: string | null = null;
    if (host === "youtu.be") {
      id = parsed.pathname.slice(1);
    } else if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname === "/watch") id = parsed.searchParams.get("v");
      else if (parsed.pathname.startsWith("/embed/")) id = parsed.pathname.split("/")[2];
      else if (parsed.pathname.startsWith("/shorts/")) id = parsed.pathname.split("/")[2];
    }
    if (!id || !/^[\w-]{6,}$/.test(id)) return null;
    return `https://www.youtube-nocookie.com/embed/${id}?${autoplay ? "autoplay=1&" : ""}rel=0`;
  } catch {
    return null;
  }
}
