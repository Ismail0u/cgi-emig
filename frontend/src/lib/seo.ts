import type { Metadata } from "next";
import { siteUrl } from "./env";
import type { AnyPage } from "./schemas";
import type { PageOf, SiteSettings } from "./schemas";

export function canonicalUrl(htmlPath: string): string {
  const clean = htmlPath.replace(/^\/+|\/+$/g, "");
  return clean ? `${siteUrl()}/${clean}` : siteUrl();
}

export function organizationJsonLd(settings: SiteSettings | null) {
  const name = settings?.club_name ?? "Club Génie Industriel de l'EMIG";
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name,
    alternateName: "CGI EMIG",
    url: siteUrl(),
    logo: `${siteUrl()}/share-image.svg`,
    ...(settings?.email ? { email: settings.email } : {}),
    ...(settings?.phone_primary
      ? { telephone: `+227${settings.phone_primary}` }
      : {}),
    ...(settings?.street_address
      ? {
          address: {
            "@type": "PostalAddress",
            addressLocality: "Niamey",
            addressCountry: "NE",
            streetAddress: settings.street_address,
          },
        }
      : {}),
  };
}

export function eventJsonLd(page: PageOf<"pages.EventPage">) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: page.title,
    description: page.summary || page.meta.search_description || undefined,
    startDate: page.start_datetime,
    endDate: page.end_datetime ?? undefined,
    eventStatus: `https://schema.org/${page.status === "CANCELLED" ? "EventCancelled" : page.status === "DONE" ? "EventCompleted" : "EventScheduled"}`,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: page.location
      ? { "@type": "Place", name: page.location, address: "Niamey, Niger" }
      : undefined,
    url: canonicalUrl(page.html_path),
  };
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
      images: og
        ? [{ url: og.full_url ?? og.url, width: og.width, height: og.height }]
        : [{ url: `${siteUrl()}/share-image.svg`, width: 1200, height: 630 }],
    },
    twitter: { card: og ? "summary_large_image" : "summary", title, description },
  };
}
