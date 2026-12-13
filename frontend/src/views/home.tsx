import Link from "next/link";
import { EmptyState, Img, Section, safe } from "@/components/ui";
import { getNavigationPaths, getPages, getPartners, getSiteSettings } from "@/lib/api";
import { isUpcoming } from "@/lib/format";
import { organizationJsonLd } from "@/lib/seo";
import type { PageOf } from "@/lib/schemas";
import { EventRows, NewsRows } from "./lists";

function ActionLink({ href, label, className }: { href: string; label: string; className: string }) {
  return href.startsWith("mailto:") ? (
    <a className={className} href={href}>{label}</a>
  ) : (
    <Link className={className} href={href}>{label}</Link>
  );
}

export async function HomeView({ page }: { page: PageOf<"pages.HomePage"> }) {
  const [settings, paths, initiatives, events, news, projects, partners] = await Promise.all([
    safe(getSiteSettings(), null),
    safe(getNavigationPaths(), new Map<string, string>()),
    safe(getPages("pages.InitiativePage"), []),
    safe(getPages("pages.EventPage", { order: "start_datetime", limit: "3" }), []),
    safe(getPages("pages.NewsPage", { order: "-date", limit: "3" }), []),
    safe(getPages("pages.ProjectPage", { limit: "3" }), []),
    safe(getPartners(), []),
  ]);
  const live = new Set(paths.keys());
  const upcoming = events.filter((event) => isUpcoming(event.start_datetime) && event.status !== "DONE");
  const contactHref = live.has("contact") ? "/contact" : settings?.email ? `mailto:${settings.email}` : null;
  const clubHref = live.has("le-club") ? "/le-club" : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd(settings)) }}
      />
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero__grid">
          <div className="hero__copy">
            <p className="hero__eyebrow">Club Génie Industriel · EMIG</p>
            <h1 className="hero__title" id="hero-title">
              <span>Imaginer.</span>
              <span>Concevoir.</span>
              <span>Transformer.</span>
            </h1>
            <p className="hero__intro">
              {page.intro ||
                "Association des élèves du domaine industriel de l’EMIG, à Niamey."}
            </p>
            <div className="btn-row hero__actions">
              {clubHref ? <Link className="btn" href={clubHref}>Découvrir le club</Link> : null}
              <a className="btn btn--ghost" href="#agenda">Explorer nos activités</a>
            </div>
          </div>
          <figure className="hero__media">
            {page.hero_image ? (
              <Img
                className="hero__image"
                image={page.hero_image}
                alt={page.hero_image_alt}
                priority
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- original, lightweight SVG illustration
              <img
                className="hero__image"
                src="/images/hero-industrial-workshop.svg"
                alt="Illustration d’un atelier de génie industriel avec un centre d’usinage et un bras robotisé."
                width="1600"
                height="1400"
                fetchPriority="high"
                decoding="async"
              />
            )}
            <figcaption className="hero__media-label">
              {page.hero_image ? "Génie industriel · EMIG" : "Illustration · atelier d’ingénierie"}
            </figcaption>
          </figure>
        </div>
      </section>

      {initiatives.length > 0 ? (
        <Section index="01" title="Nos initiatives" id="initiatives">
          <div className="panels">
            {initiatives.map((item) => (
              <article
                key={item.id}
                className={`panel ${item.key === "CI_CGI" ? "panel--ci" : "panel--lerm"}`}
              >
                <span className="panel__acronym">
                  {item.key === "CI_CGI" ? "CI-CGI" : "LERM AZIMUT-CGI"}
                </span>
                <h3>{item.official_name}</h3>
                {item.tagline ? <p className="panel__tagline">{item.tagline}</p> : null}
                <p>{item.mission}</p>
                <Link href={`/${item.html_path}`}>Découvrir l&apos;initiative <span aria-hidden="true">→</span></Link>
              </article>
            ))}
          </div>
        </Section>
      ) : null}

      <Section index="02" title="Activités et rendez-vous" id="agenda"
        moreHref={live.has("evenements") ? "/evenements" : undefined}
        moreLabel="Tout le calendrier">
        {upcoming.length > 0 ? (
          <EventRows events={upcoming} />
        ) : (
          <EmptyState title="Aucun événement à venir pour le moment.">
            Le calendrier sera actualisé lorsqu&apos;une date sera publiée.
          </EmptyState>
        )}
      </Section>

      <Section index="03" title="Projets et réalisations" id="projets"
        moreHref={live.has("projets") ? "/projets" : undefined}>
        {projects.length > 0 ? (
          <ul className="grid-2">
            {projects.map((project) => (
              <li className="card" key={project.id}>
                <h3><Link href={`/${project.html_path}`}>{project.title}</Link></h3>
                {project.summary ? <p>{project.summary}</p> : null}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Aucun projet publié pour le moment.">
            Les réalisations seront présentées après leur validation éditoriale.
          </EmptyState>
        )}
      </Section>

      <Section index="04" title="Actualités" id="actualites"
        moreHref={live.has("actualites") ? "/actualites" : undefined}>
        {news.length > 0 ? (
          <NewsRows items={news} />
        ) : (
          <EmptyState title="Aucune actualité publiée pour le moment." />
        )}
      </Section>

      {partners.length > 0 ? (
        <Section index="05" title="Partenaires" id="partenaires">
          <ul className="partner-list">
            {partners.map((partner) => (
              <li className="partner" key={partner.id}>
                {partner.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element -- Wagtail supplies the public logo URL and dimensions.
                  <img
                    className="partner__logo"
                    src={partner.logo.full_url ?? partner.logo.url}
                    width={partner.logo.width}
                    height={partner.logo.height}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                ) : null}
                <h3>{partner.name}</h3>
                {partner.description ? <p>{partner.description}</p> : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <section className="cta-band" aria-labelledby="cta-title">
        <div className="container cta-band__inner">
          <div>
            <p className="eyebrow">Rejoindre la dynamique</p>
            <h2 id="cta-title">Un projet, un partenariat, une question ?</h2>
          </div>
          {contactHref ? (
            <ActionLink
              className="btn btn--light"
              href={contactHref}
              label={live.has("contact") ? "Écrire au Bureau" : "Nous écrire"}
            />
          ) : clubHref ? <Link className="btn btn--light" href={clubHref}>Découvrir le club</Link> : null}
        </div>
      </section>
    </>
  );
}
