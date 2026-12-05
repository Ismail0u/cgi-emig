import type { MetadataRoute } from "next";
import { neverCache } from "@/components/ui";
import { getSitemapPages } from "@/lib/api";
import { canonicalUrl } from "@/lib/seo";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    const pages = await getSitemapPages();
    const entries = new Map<string, MetadataRoute.Sitemap[number]>();
    for (const page of pages) {
      const path = page.html_path;
      entries.set(path, {
        url: canonicalUrl(path),
        lastModified: page.meta.first_published_at
          ? new Date(page.meta.first_published_at)
          : undefined,
        changeFrequency: path === "" ? "weekly" : "monthly",
        priority: path === "" ? 1 : 0.7,
      });
    }
    return [...entries.values()];
  } catch {
    await neverCache();
    return [];
  }
}
