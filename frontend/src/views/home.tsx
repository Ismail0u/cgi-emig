import Link from "next/link";
import { EmptyState, Section, safe } from "@/components/ui";
import { getPages, getSiteSettings } from "@/lib/api";
import { isUpcoming } from "@/lib/format";
import { organizationJsonLd } from "@/lib/seo";
import type { PageOf } from "@/lib/schemas";
import { EventRows, NewsRows } from "./lists";

function mottoWords(motto: string): string[] {
  const words = motto.split(/\s*[–—-]\s*/).filter(Boolean);
  return words.length > 0 ? words : ["Innovation", "Rigueur", "Performance"];
}

export async function HomeView({ page }: { page: PageOf<"pages.HomePage"> }) {
  const [settings, initiatives, events, news] = await Promise.all([
    safe(getSiteSettings(), null),
    safe(getPages("pages.InitiativePage"), []),
    safe(getPages("pages.EventPage", { order: "start_datetime" }), []),
    safe(getPages("pages.NewsPage", { order: "-date", limit: "3" }), []),
  ]);
  const upcoming = events.filter((e) => isUpcoming(e.start_datetime) && e.status !== "DONE").slice(0, 3);
  const words = mottoWords(page.tagline || settings?.motto || "");
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd(settings)) }}
      />
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero__grid">
          <div>
            <p className="eyebrow">Club Génie Industriel · EMIG · Niamey</p>
            <h1 className="hero__title" id="hero-title">
              {words.map((word) => (
                <span key={word}>{word}</span>
              ))}
            </h1>
          </div>
          <div>
            {page.intro ? <p className="hero__intro">{page.intro}</p> : null}
            <div className="btn-row">
              <Link className="btn" href="/le-club">
                Découvrir le club
              </Link>
              <Link className="btn btn--ghost" href="/contact">
                Nous contacter
              </Link>
            </div>
          </div>
        </div>
      </section>

      {initiatives.length > 0 ? (
        <Section index="01" title="Deux initiatives" id="initiatives">
          <div className="panels">
            {initiatives.map((item, i) => (
              <article key={item.id} className={i % 2 === 0 ? "panel" : "panel panel--alt"}>
                <span className="panel__acronym">{item.key === "CI_CGI" ? "CI-CGI" : "LERM"}</span>
                <h3 style={{ fontSize: "var(--fs-md)" }}>{item.official_name}</h3>
                {item.tagline ? <p className="panel__tagline">{item.tagline}</p> : null}
                <p>{item.mission}</p>
                <Link href={`/${item.html_path}`}>En savoir plus</Link>
              </article>
            ))}
          </div>
        </Section>
      ) : null}

      <Section index="02" title="Prochains rendez-vous" id="agenda" moreHref="/evenements" moreLabel="Tout le calendrier">
        {upcoming.length > 0 ? (
          <EventRows events={upcoming} />
        ) : (
          <EmptyState title="Aucun événement à venir pour le moment.">
            Le calendrier est mis à jour dès qu&apos;une date est retenue.
          </EmptyState>
        )}
      </Section>

      {news.length > 0 ? (
        <Section index="03" title="Actualités" id="actualites" moreHref="/actualites">
          <NewsRows items={news} />
        </Section>
      ) : null}

      <section className="cta-band" aria-labelledby="cta-title">
        <div className="container">
          <h2 id="cta-title">Un projet, un partenariat, une question ?</h2>
          <Link className="btn btn--light" href="/contact">
            Écrire au Bureau
          </Link>
        </div>
      </section>
    </>
  );
}

