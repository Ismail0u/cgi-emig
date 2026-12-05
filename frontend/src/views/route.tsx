import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Unavailable, neverCache } from "@/components/ui";
import { ApiError, getPageByPath, getPages } from "@/lib/api";
import type { AnyPage, PageType } from "@/lib/schemas";
import { pageMetadata } from "@/lib/seo";
import { PageView } from "./registry";

/** Server component behind every public route: resolve the page by path, then render its view. */
export async function PageRoute({ path, status }: { path: string; status?: string }) {
  let page: AnyPage;
  try {
    page = await getPageByPath(path);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    if (error instanceof ApiError) {
      await neverCache();
      return <Unavailable />;
    }
    throw error;
  }
  return <PageView page={page} status={status} />;
}

export async function routeMetadata(path: string): Promise<Metadata> {
  try {
    return pageMetadata(await getPageByPath(path));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    return {};
  }
}

/** Pre-render known detail pages; unknown ones are rendered on demand (ISR). */
export async function slugsOf(type: PageType): Promise<{ slug: string }[]> {
  try {
    const pages = await getPages(type);
    return pages.map((page) => ({ slug: page.meta.slug }));
  } catch {
    return [];
  }
}
