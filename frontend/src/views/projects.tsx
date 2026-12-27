import Link from "next/link";
import { Stream } from "@/components/Stream";
import { Breadcrumbs, EmptyState, Img, PageHeader, safe } from "@/components/ui";
import { getPages } from "@/lib/api";
import { projectDomainLabel, projectStatusLabel } from "@/lib/labels";
import type { PageOf } from "@/lib/schemas";
import { Fact } from "./facts";

export async function ProjectIndexView({ page }: { page: PageOf<"pages.ProjectIndexPage"> }) {
  const projects = await safe(getPages("pages.ProjectPage"), []);
  return (
    <>
      <PageHeader eyebrow="Réalisations" title={page.title} lede={page.intro} />
      <div className="container page-body">
        {projects.length > 0 ? (
          <ul className="grid-2">
            {projects.map((p) => (
              <li key={p.id}>
                <article className="editorial-card">
                  {p.cover_image ? (
                    <Img
                      className="editorial-card__image"
                      image={p.cover_image}
                      alt={p.cover_decorative ? "" : p.cover_alt}
                      sizes="(min-width: 48rem) 36rem, 100vw"
                    />
                  ) : (
                    <div className="editorial-card__fallback" aria-hidden="true">
                      <span>{projectDomainLabel[p.domain]}</span>
                    </div>
                  )}
                  <div className="editorial-card__body">
                    <div className="row__meta">
                    <span className="tag tag--strong">{projectStatusLabel[p.status]}</span>
                    <span>{projectDomainLabel[p.domain]}</span>
                    </div>
                    <h2>
                      <Link href={`/${p.html_path}`}>{p.title}</Link>
                    </h2>
                    <p>{p.summary}</p>
                    <Link className="editorial-card__link" href={`/${p.html_path}`}>
                      Découvrir
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Aucun projet publié pour le moment.">
            Les projets sélectionnés par la Cellule d&apos;Innovation apparaîtront ici.
          </EmptyState>
        )}
      </div>
    </>
  );
}

export function ProjectView({ page }: { page: PageOf<"pages.ProjectPage"> }) {
  return (
    <>
      <PageHeader eyebrow={projectDomainLabel[page.domain]} title={page.title} lede={page.summary}>
        <Breadcrumbs items={[{ label: "Projets", href: "/projets" }, { label: page.title }]} />
      </PageHeader>
      <div className="container page-body">
        {page.cover_image ? (
          <div className="cover">
            <Img image={page.cover_image} alt={page.cover_decorative ? "" : page.cover_alt} priority />
          </div>
        ) : null}
        <div className="split">
          <Stream blocks={page.body} />
          <aside className="aside-box">
            <h2>Le projet</h2>
            <dl>
              <dt>Statut</dt>
              <dd>{projectStatusLabel[page.status]}</dd>
              <Fact label="Appel à projets" value={page.call_edition} />
              <Fact label="Équipe" value={page.team_public} />
            </dl>
          </aside>
        </div>
        {page.problem || page.objectives || page.technologies || page.results ? (
          <dl className="project-details">
            <Fact label="Problématique" value={page.problem} />
            <Fact label="Objectifs" value={page.objectives} />
            <Fact label="Technologies et outils" value={page.technologies} />
            <Fact label="Résultats et livrables" value={page.results} />
          </dl>
        ) : null}
      </div>
    </>
  );
}
