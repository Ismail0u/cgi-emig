import Link from "next/link";
import { Img } from "@/components/ui";
import { dateParts, formatWhen } from "@/lib/format";
import { eventStatusLabel, eventTypeLabel, newsCategoryLabel } from "@/lib/labels";
import type { EventPage, NewsPage } from "@/lib/schemas";

export function EventRows({ events }: { events: EventPage[] }) {
  return (
    <ul className="editorial-grid">
      {events.map((event) => {
        const { day, month, year } = dateParts(event.start_datetime);
        const confirmed = event.status === "CONFIRMED" || event.status === "DONE";
        return (
          <li key={event.id}>
            <article className="editorial-card">
              {event.cover_image ? (
                <Img
                  className="editorial-card__image"
                  image={event.cover_image}
                  alt={event.cover_decorative ? "" : event.cover_alt}
                  sizes="(min-width: 48rem) 36rem, 100vw"
                />
              ) : (
                <div className="editorial-card__fallback" aria-hidden="true">
                  <span>{day} {month} {year}</span>
                  <strong>{eventTypeLabel[event.event_type]}</strong>
                </div>
              )}
              <div className="editorial-card__body">
              <div className="row__meta">
                <span>{eventTypeLabel[event.event_type]}</span>
                <span className={confirmed ? "tag tag--strong" : "tag"}>
                  {eventStatusLabel[event.status]}
                </span>
              </div>
              <h3 className="row__title">
                <Link href={`/${event.html_path}`}>{event.title}</Link>
              </h3>
              <p className="editorial-card__summary">
                <span className="visually-hidden">Date : </span>
                {formatWhen(event.start_datetime, event.end_datetime, event.has_time)}
                {event.location ? ` · ${event.location}` : ""}
              </p>
              {event.summary ? <p>{event.summary}</p> : null}
              <Link className="editorial-card__link" href={`/${event.html_path}`}>Découvrir</Link>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}

export function NewsRows({ items, level: Title = "h3" }: { items: NewsPage[]; level?: "h2" | "h3" }) {
  return (
    <ul className="editorial-grid">
      {items.map((item) => {
        const { day, month, year } = dateParts(`${item.date}T12:00:00+01:00`);
        return (
          <li key={item.id}>
            <article className="editorial-card">
              {item.cover_image ? (
                <Img
                  className="editorial-card__image"
                  image={item.cover_image}
                  alt={item.cover_decorative ? "" : item.cover_alt}
                  sizes="(min-width: 48rem) 36rem, 100vw"
                />
              ) : (
                <div className="editorial-card__fallback" aria-hidden="true">
                  <span>{day} {month} {year}</span>
                  <strong>{newsCategoryLabel[item.category]}</strong>
                </div>
              )}
              <div className="editorial-card__body">
              <div className="row__meta">
                <span className="tag">{newsCategoryLabel[item.category]}</span>
                {item.featured ? <span className="tag tag--strong">À la une</span> : null}
              </div>
              <Title className="row__title">
                <Link href={`/${item.html_path}`}>{item.title}</Link>
              </Title>
              <p>{item.summary}</p>
              <Link className="editorial-card__link" href={`/${item.html_path}`}>Lire la suite</Link>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
