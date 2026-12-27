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
    lang: "en",
    path: "/privacy-policy",
    fallbackTitle: "Privacy Policy | Dr. Ayman Tarek",
    fallbackDescription: "How Dr. Ayman Tarek's clinic collects, uses, and protects your personal information.",
    settings,
    robotsIndex: false,
    robotsFollow: true,
  });
}

export default function PrivacyPolicyPage() {
  return <LegalPageContent content={privacyPolicyContent} />;
}
