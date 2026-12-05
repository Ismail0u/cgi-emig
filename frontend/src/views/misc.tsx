import Link from "next/link";
import { Stream } from "@/components/Stream";
import { EmptyState, PageHeader, Section, safe } from "@/components/ui";
import { getPartners, getSiteSettings } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { partnerRelationLabel, resourceCategoryLabel } from "@/lib/labels";
import type { PageOf } from "@/lib/schemas";

export async function PartnersView({ page }: { page: PageOf<"pages.PartnersPage"> }) {
  const partners = await safe(getPartners(), []);
  const groups = (Object.keys(partnerRelationLabel) as (keyof typeof partnerRelationLabel)[])
    .map((relation) => ({ relation, items: partners.filter((p) => p.relation === relation) }))
    .filter((group) => group.items.length > 0);
  return (
    <>
      <PageHeader eyebrow="Réseau" title={page.title} lede={page.intro} />
      {groups.length > 0 ? (
        groups.map((group, i) => (
          <Section key={group.relation} index={String(i + 1).padStart(2, "0")} title={partnerRelationLabel[group.relation]}>
            <ul className="grid-3">
              {group.items.map((p) => (
                <li key={p.id}>
                  <div className="card">
                    <h3>{p.website ? <a href={p.website} rel="noopener">{p.name}</a> : p.name}</h3>
                    {p.description ? <p>{p.description}</p> : null}
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        ))
      ) : (
        <div className="container page-body">
          <EmptyState title="Aucun partenaire à afficher pour le moment.">
            Les structures ne sont citées qu&apos;avec leur accord écrit.
          </EmptyState>
        </div>
      )}
    </>
  );
}

export function ResourcesView({ page }: { page: PageOf<"pages.ResourcesPage"> }) {
  const categories = (Object.keys(resourceCategoryLabel) as (keyof typeof resourceCategoryLabel)[])
    .map((category) => ({ category, items: page.items_public.filter((i) => i.category === category) }))
    .filter((group) => group.items.length > 0);
  return (
    <>
      <PageHeader eyebrow="Documents" title={page.title} lede={page.intro} />
      {categories.length > 0 ? (
        categories.map((group, i) => (
          <Section key={group.category} index={String(i + 1).padStart(2, "0")} title={resourceCategoryLabel[group.category]}>
            <ul className="downloads">
              {group.items.map((item) => (
                <li key={item.url}>
                  <a href={item.url}>
                    <strong>{item.title}</strong>
                  </a>
                  <span>
                    {item.version ? `Version ${item.version}` : ""}
                    {item.published_date ? ` · ${formatDate(`${item.published_date}T12:00:00+01:00`)}` : ""}
                  </span>
                </li>
              ))}
            </ul>
          </Section>
        ))
      ) : (
        <div className="container page-body">
          <EmptyState title="Aucun document publié pour le moment.">
            Seuls les documents validés par le Bureau exécutif sont mis en ligne.
          </EmptyState>
        </div>
      )}
    </>
  );
}

export async function ContactView({ page }: { page: PageOf<"pages.ContactPage"> }) {
  const s = await safe(getSiteSettings(), null);
  return (
    <>
      <PageHeader eyebrow="Contact" title={page.title} lede={page.intro} />
      <div className="container page-body">
        {s ? (
          <ul className="contact-list">
            {s.email ? (
              <li>
                <strong>E-mail</strong>
                <a href={`mailto:${s.email}`}>{s.email}</a>
              </li>
            ) : null}
            {s.phone_primary || s.phone_secondary ? (
              <li>
                <strong>Téléphone</strong>
                {[s.phone_primary, s.phone_secondary].filter(Boolean).map((phone) => (
                  <span key={phone} style={{ display: "block" }}>
                    <a href={`tel:+227${phone}`}>{phone}</a>
                  </span>
                ))}
              </li>
            ) : null}
            {s.postal_box || s.street_address ? (
              <li>
                <strong>Adresse</strong>
                <span style={{ display: "block" }}>{s.street_address}</span>
                <span style={{ display: "block" }}>{s.postal_box}</span>
              </li>
            ) : null}
          </ul>
        ) : (
          <EmptyState title="Coordonnées momentanément indisponibles." />
        )}
        <p style={{ marginTop: "var(--s-6)" }}>
          <Link href="/">Retour à l&apos;accueil</Link>
        </p>
      </div>
    </>
  );
}

export function LegalView({ page }: { page: PageOf<"pages.LegalPage"> }) {
  return (
    <>
      <PageHeader
        eyebrow="Informations légales"
        title={page.title}
        lede={page.last_updated ? `Dernière mise à jour : ${formatDate(`${page.last_updated}T12:00:00+01:00`)}` : undefined}
      />
      <div className="container page-body">
        <Stream blocks={page.body} />
      </div>
    </>
  );
}
