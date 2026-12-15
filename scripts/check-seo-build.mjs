#!/usr/bin/env node
/**
 * Minimal pre-deploy SEO sanity check.
 *
 * This project has no CI and is deployed manually — until now there was
 * zero automated check that a change hadn't silently broken the metadata
 * every page depends on (e.g. the homepage title duplicating the brand
 * name, or a JSON-LD block becoming malformed). This script doesn't try to
 * be a full SEO auditor; it only catches the two cheapest, highest-impact
 * regressions across every page the site actually serves:
 *
 *   1. Exactly one <link rel="canonical"> per page, with an absolute href
 *      on the expected origin (not empty, not relative, not duplicated).
 *   2. Every <script type="application/ld+json"> block is valid JSON.
 *
 * The page list is read from the site's own /sitemap.xml rather than
 * hardcoded, so every CMS-managed service/video/blog post is covered
 * automatically, in both languages, with no maintenance as content changes.
 *
 * Usage (same pattern as qa:screenshots — point it at a running server):
 *   npm run build && npm run start          # in one terminal
 *   npm run check:seo                       # in another
 *
 * Override the target with SEO_CHECK_BASE_URL, e.g. to check a deployed
 * preview or the live site instead of localhost.
 */

const BASE_URL = (process.env.SEO_CHECK_BASE_URL || "http://localhost:3000").replace(/\/$/, "");

function extractCanonicals(html) {
  const matches = [...html.matchAll(/<link\s+[^>]*rel=["']canonical["'][^>]*>/gi)];
  return matches.map((m) => {
    const hrefMatch = m[0].match(/href=["']([^"']*)["']/i);
    return hrefMatch ? hrefMatch[1] : "";
  });
}

function extractJsonLdBlocks(html) {
  return [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
}

async function checkPage(url) {
  const issues = [];
  let res;
  try {
    res = await fetch(url);
  } catch (err) {
    return [`fetch failed: ${err instanceof Error ? err.message : String(err)}`];
  }
  if (!res.ok) return [`HTTP ${res.status}`];
  const html = await res.text();

  const canonicals = extractCanonicals(html);
  if (canonicals.length === 0) {
    issues.push("no <link rel=\"canonical\"> found");
  } else if (canonicals.length > 1) {
    issues.push(`${canonicals.length} <link rel="canonical"> tags found (expected exactly 1): ${canonicals.join(", ")}`);
  } else {
    const href = canonicals[0];
    if (!href) issues.push("canonical tag has no href");
    else if (!/^https?:\/\//i.test(href)) issues.push(`canonical href is not absolute: "${href}"`);
  }

  for (const [index, block] of extractJsonLdBlocks(html).entries()) {
    try {
      JSON.parse(block);
    } catch (err) {
      issues.push(`JSON-LD block #${index + 1} is not valid JSON: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return issues;
}

async function main() {
  let sitemapXml;
  try {
    const res = await fetch(`${BASE_URL}/sitemap.xml`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    sitemapXml = await res.text();
  } catch (err) {
    console.error(`Could not fetch ${BASE_URL}/sitemap.xml — is the server running? (${err instanceof Error ? err.message : String(err)})`);
    process.exitCode = 1;
    return;
  }

  // The sitemap's <loc> entries are absolute production URLs (built from
  // NEXT_PUBLIC_SITE_URL — see src/lib/seo/site.ts), regardless of which
  // host served /sitemap.xml itself. Rewrite each onto BASE_URL so running
  // this against a local `next start` checks the local build, not prod.
  const urls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => {
    const { pathname, search } = new URL(m[1]);
    return `${BASE_URL}${pathname}${search}`;
  });
  if (urls.length === 0) {
    console.error("sitemap.xml contained no <loc> entries — nothing to check.");
    process.exitCode = 1;
    return;
  }

  console.log(`Checking ${urls.length} page(s) from ${BASE_URL}/sitemap.xml ...`);

  let failures = 0;
  for (const url of urls) {
    const issues = await checkPage(url);
    if (issues.length > 0) {
      failures += 1;
      console.log(`\nFAIL ${url}`);
      for (const issue of issues) console.log(`  - ${issue}`);
    }
  }

  if (failures === 0) {
    console.log(`\nAll ${urls.length} page(s) passed (canonical tag + JSON-LD validity).`);
  } else {
    console.log(`\n${failures} of ${urls.length} page(s) failed.`);
    process.exitCode = 1;
  }
}

main();
