import type { Metadata } from "next";
import { getSiteSettings } from "@/server/repositories/settings";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { LegalPageContent } from "@/components/sections/LegalPageContent";
import { termsOfServiceContent } from "@/data/legalContent";

// Deliberately noindex (legal boilerplate, kept out of the sitemap), but
// still gets a self canonical, hreflang pair and its own og:url instead of
// inheriting the homepage's from the root layout.
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildPageMetadata({
    lang: "ar",
    path: "/ar/terms-of-service",
    fallbackTitle: "شروط الاستخدام | د. أيمن طارق",
    fallbackDescription: "الشروط التي تحكم استخدامك لموقع عيادة د. أيمن طارق.",
    settings,
    robotsIndex: false,
    robotsFollow: true,
  });
}

export default function TermsOfServicePageArabic() {
  return <LegalPageContent content={termsOfServiceContent} />;
}
