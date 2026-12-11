import Link from "next/link";
import { Img } from "@/components/ui";
import { dateParts, formatWhen } from "@/lib/format";
import { eventStatusLabel, eventTypeLabel, newsCategoryLabel } from "@/lib/labels";
import type { EventPage, NewsPage } from "@/lib/schemas";

export function EventRows({ events }: { events: EventPage[] }) {
  return (
    <ul className="rows">
      {events.map((event) => {
        const { day, month, year } = dateParts(event.start_datetime);
        const confirmed = event.status === "CONFIRMED" || event.status === "DONE";
        return (
          <li key={event.id} className="row">
            <div className="row__date" aria-hidden="true">
              <span className="row__day">{day}</span>
              <span className="row__month">
                {month} {year}
              </span>
            </div>
            <div>
              <div className="row__meta">
                <span>{eventTypeLabel[event.event_type]}</span>
                <span className={confirmed ? "tag tag--strong" : "tag"}>
                  {eventStatusLabel[event.status]}
                </span>
              </div>
              <h3 className="row__title">
                <Link href={`/${event.html_path}`}>{event.title}</Link>
              </h3>
              <p>
                <span className="visually-hidden">Date : </span>
                {formatWhen(event.start_datetime, event.end_datetime, event.has_time)}
                {event.location ? ` · ${event.location}` : ""}
              </p>
              {event.summary ? <p>{event.summary}</p> : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function NewsRows({ items, level: Title = "h3" }: { items: NewsPage[]; level?: "h2" | "h3" }) {
  return (
    <ul className="rows">
      {items.map((item) => {
        const { day, month, year } = dateParts(`${item.date}T12:00:00+01:00`);
        return (
          <li key={item.id} className="row">
            <div className="row__date" aria-hidden="true">
              <span className="row__day">{day}</span>
              <span className="row__month">
                {month} {year}
              </span>
            </div>
            <div>
              <div className="row__meta">
                <span className="tag">{newsCategoryLabel[item.category]}</span>
                {item.featured ? <span className="tag tag--strong">À la une</span> : null}
              </div>
              <Title className="row__title">
                <Link href={`/${item.html_path}`}>{item.title}</Link>
              </Title>
              <p>{item.summary}</p>
              {item.cover_image ? (
                <div style={{ marginTop: "var(--s-3)", maxWidth: "24rem" }}>
                  <Img
                    image={item.cover_image}
                    alt={item.cover_decorative ? "" : item.cover_alt}
                    sizes="(min-width: 48rem) 24rem, 100vw"
                  />
                </div>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
