import Link from "next/link";
import { Stream } from "@/components/Stream";
import { Breadcrumbs, EmptyState, Img, PageHeader, safe } from "@/components/ui";
import { getPages } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { newsCategoryLabel } from "@/lib/labels";
import { canonicalUrl } from "@/lib/seo";
import type { PageOf } from "@/lib/schemas";
import { NewsRows } from "./lists";

export async function NewsIndexView({ page }: { page: PageOf<"pages.NewsIndexPage"> }) {
  const items = await safe(getPages("pages.NewsPage", { order: "-date" }), []);
  return (
    <>
      <PageHeader eyebrow="Actualités" title={page.title} lede={page.intro} />
      <div className="container page-body">
        {items.length > 0 ? (
          <NewsRows items={items} level="h2" />
        ) : (
          <EmptyState title="Aucune actualité publiée pour le moment." />
        )}
      </div>
    </>
  );
}

export function NewsView({ page }: { page: PageOf<"pages.NewsPage"> }) {
  return (
    <>
      <PageHeader eyebrow={newsCategoryLabel[page.category]} title={page.title} lede={page.summary}>
        <Breadcrumbs items={[{ label: "Actualités", href: "/actualites" }, { label: page.title }]} />
        <p className="row__meta" style={{ marginTop: "var(--s-4)" }}>
          <time dateTime={page.date}>{formatDate(`${page.date}T12:00:00+01:00`)}</time>
        </p>
      </PageHeader>
      <div className="container page-body">
        <article>
          <p className="news-share">
            <a
              href={`mailto:?subject=${encodeURIComponent(page.title)}&body=${encodeURIComponent(canonicalUrl(page.html_path))}`}
            >
              Partager par e-mail
            </a>
          </p>
          {page.cover_image ? (
            <div className="cover">
              <Img
                image={page.cover_image}
                alt={page.cover_decorative ? "" : page.cover_alt}
                priority
              />
            </div>
          ) : null}
          <div className="split">
            <Stream blocks={page.body} />
            {page.related_event_public ? (
              <aside className="aside-box">
                <h2>Événement lié</h2>
                <Link href={`/${page.related_event_public.html_path}`}>
                  {page.related_event_public.title}
                </Link>
              </aside>
            ) : null}
          </div>
        </article>
      </div>
    </>
  );
}
