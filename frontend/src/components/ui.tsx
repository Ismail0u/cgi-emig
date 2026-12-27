import Link from "next/link";
import { connection } from "next/server";
import type { ReactNode } from "react";
import type { ResponsiveImage } from "@/lib/schemas";
import type { Partner } from "@/lib/schemas";

export function PageHeader(props: {
  eyebrow: string;
  title: string;
  lede?: string;
  children?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div className="container">
        <p className="eyebrow">{props.eyebrow}</p>
        <h1 className="page-title">{props.title}</h1>
        {props.lede ? <p className="page-lede">{props.lede}</p> : null}
        {props.children}
      </div>
    </header>
  );
}

export function Section(props: {
  index?: string;
  title: string;
  id?: string;
  moreHref?: string;
  moreLabel?: string;
  children: ReactNode;
}) {
  const headingId = props.id ? `${props.id}-title` : undefined;
  return (
    <section className="section" id={props.id} aria-labelledby={headingId}>
      <div className="container">
        <div className="section__head">
          {props.index ? <span className="section__index">{props.index}</span> : null}
          <h2 className="section__title" id={headingId}>
            {props.title}
          </h2>
          {props.moreHref ? (
            <Link className="section__more" href={props.moreHref}>
              {props.moreLabel ?? "Tout voir"}
            </Link>
          ) : null}
        </div>
        {props.children}
      </div>
    </section>
  );
}

export function EmptyState(props: { title: string; children?: ReactNode }) {
  return (
    <div className="empty" role="status">
      <strong>{props.title}</strong>
      {props.children}
    </div>
  );
}

export function Unavailable() {
  return (
    <div className="container page-body">
      <EmptyState title="Contenu momentanément indisponible">
        Merci de réessayer dans quelques minutes.
      </EmptyState>
    </div>
  );
}

export function Breadcrumbs(props: { items: { label: string; href?: string }[] }) {
  return (
    <nav className="breadcrumbs" aria-label="Fil d'Ariane">
      <ol>
        <li>
          <Link href="/">Accueil</Link>
        </li>
        {props.items.map((item) => (
          <li key={item.label}>
            {item.href ? <Link href={item.href}>{item.label}</Link> : <span>{item.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Responsive WebP image: explicit size (no layout shift), lazy by default. */
export function Img(props: {
  image: ResponsiveImage;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  const { image } = props;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- renditions are already sized WebP files
    <img
      className={props.className}
      src={image.src}
      srcSet={image.srcset.map((s) => `${s.url} ${s.width}w`).join(", ")}
      sizes={props.sizes ?? "(min-width: 64rem) 66vw, 100vw"}
      width={image.width}
      height={image.height}
      alt={props.alt}
      loading={props.priority ? "eager" : "lazy"}
      fetchPriority={props.priority ? "high" : "auto"}
      decoding="async"
    />
  );
}

/**
 * Never let an error state be cached: calling `connection()` opts this render out of static
 * generation / ISR, so a failed render is not stored and Next.js keeps serving the last good page.
 */
export async function neverCache(): Promise<void> {
  await connection();
}

/** Await a CMS call; on failure return a fallback for this render only (never cached). */
export async function safe<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch {
    await neverCache();
    return fallback;
  }
}

export function PartnerMarquee({ partners }: { partners: Partner[] }) {
  const logos = partners.filter((partner) => partner.logo);
  if (logos.length === 0) return null;
  return (
    <div className="partner-marquee" role="region" aria-label="Partenaires du Club">
      <div className="partner-marquee__track">
        {[...logos, ...logos].map((partner, index) => (
          <div className="partner-marquee__item" key={`${partner.id}-${index}`}>
            {partner.website ? (
              <a
                href={partner.website}
                rel="noopener noreferrer"
                target="_blank"
                aria-label={`Voir le site de ${partner.name}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={partner.logo!.full_url ?? partner.logo!.url}
                  width={partner.logo!.width}
                  height={partner.logo!.height}
                  alt={partner.name}
                  loading="lazy"
                  decoding="async"
                />
              </a>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={partner.logo!.full_url ?? partner.logo!.url}
                width={partner.logo!.width}
                height={partner.logo!.height}
                alt={partner.name}
                loading="lazy"
                decoding="async"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
