import { Stream } from "@/components/Stream";
import { Breadcrumbs, EmptyState, Img, PageHeader, Section, safe } from "@/components/ui";
import { getPages } from "@/lib/api";
import { formatWhen, isUpcoming } from "@/lib/format";
import { eventStatusLabel, eventTypeLabel } from "@/lib/labels";
import { eventJsonLd } from "@/lib/seo";
import type { PageOf } from "@/lib/schemas";
import { Fact } from "./facts";
import { EventRows } from "./lists";

export async function EventIndexView({ page }: { page: PageOf<"pages.EventIndexPage"> }) {
  const events = await safe(getPages("pages.EventPage", { order: "start_datetime" }), []);
  const upcoming = events.filter((e) => isUpcoming(e.start_datetime) && e.status !== "DONE");
  const past = events.filter((e) => !upcoming.includes(e)).reverse();
  return (
    <>
      <PageHeader eyebrow="Calendrier" title={page.title} lede={page.intro} />
      <Section index="01" title="À venir">
        {upcoming.length > 0 ? (
          <EventRows events={upcoming} />
        ) : (
          <EmptyState title="Aucun événement à venir pour le moment.">
            Le calendrier est mis à jour dès qu&apos;une date est retenue.
          </EmptyState>
        )}
      </Section>
      {past.length > 0 ? (
        <Section index="02" title="Passés">
          <EventRows events={past} />
        </Section>
      ) : null}
    </>
  );
}

export function EventView({ page }: { page: PageOf<"pages.EventPage"> }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd(page)) }}
      />
      <PageHeader eyebrow={eventTypeLabel[page.event_type]} title={page.title} lede={page.summary}>
        <Breadcrumbs items={[{ label: "Événements", href: "/evenements" }, { label: page.title }]} />
      </PageHeader>
      <div className="container page-body">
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
          <aside className="aside-box" aria-label="Informations pratiques">
            <h2>Informations</h2>
            <dl>
              <dt>Statut</dt>
              <dd>{eventStatusLabel[page.status]}</dd>
              <dt>Date</dt>
              <dd>{formatWhen(page.start_datetime, page.end_datetime, page.has_time)}</dd>
              <Fact label="Lieu" value={page.location} />
              <Fact label="Structure hôte" value={page.host_partner_public?.name} />
              <Fact label="Places" value={page.capacity} />
              {page.registration_url ? (
                <>
                  <dt>Inscription</dt>
                  <dd>
                    <a href={page.registration_url} rel="noopener noreferrer" target="_blank">
                      S&apos;inscrire
                    </a>
                  </dd>
                </>
              ) : null}
            </dl>
          </aside>
        </div>
      </div>
    </>
  );
}
