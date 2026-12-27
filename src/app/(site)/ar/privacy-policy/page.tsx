import type { Metadata } from "next";
import { getSiteSettings } from "@/server/repositories/settings";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { LegalPageContent } from "@/components/sections/LegalPageContent";
import { privacyPolicyContent } from "@/data/legalContent";

// Deliberately noindex (legal boilerplate, kept out of the sitemap), but
// still gets a self canonical, hreflang pair and its own og:url instead of
// inheriting the homepage's from the root layout.
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildPageMetadata({
    lang: "ar",
    path: "/ar/privacy-policy",
    fallbackTitle: "سياسة الخصوصية | د. أيمن طارق",
    fallbackDescription: "كيف تقوم عيادة د. أيمن طارق بجمع بياناتك الشخصية واستخدامها وحمايتها.",
    settings,
    robotsIndex: false,
    robotsFollow: true,
  });
}

export default function PrivacyPolicyPageArabic() {
  return <LegalPageContent content={privacyPolicyContent} />;
}
