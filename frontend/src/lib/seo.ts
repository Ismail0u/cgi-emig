import type { Metadata } from "next";
import { siteUrl } from "./env";
import type { AnyPage } from "./schemas";

export function canonicalUrl(htmlPath: string): string {
  const clean = htmlPath.replace(/^\/+|\/+$/g, "");
  return clean ? `${siteUrl()}/${clean}` : siteUrl();
}

/** Metadata for any CMS page: SEO title/description, canonical, Open Graph, noindex. */
export function pageMetadata(page: AnyPage): Metadata {
  const title = page.meta.seo_title || page.title;
  const summary = "summary" in page ? page.summary : "";
  const description = page.meta.search_description || summary || undefined;
  const og = page.og_image;
  const url = canonicalUrl(page.html_path);
  return {
    title: page.html_path === "" ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    robots: page.noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "website",
      locale: "fr_FR",
      siteName: "Club Génie Industriel – EMIG",
      title,
      description,
      url,
      images: og ? [{ url: og.full_url ?? og.url, width: og.width, height: og.height }] : undefined,
    },
    twitter: { card: og ? "summary_large_image" : "summary", title, description },
  };
}
