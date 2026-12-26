import Link from "next/link";
import { Stream } from "@/components/Stream";
import { Breadcrumbs, EmptyState, Img, PageHeader, Section, safe } from "@/components/ui";
import { getPages, getSiteSettings, getTeamMembers } from "@/lib/api";
import { initials } from "@/lib/format";
import type { PageOf, TeamMember } from "@/lib/schemas";

export async function AboutView({ page }: { page: PageOf<"pages.AboutPage"> }) {
  const settings = await safe(getSiteSettings(), null);
  const exercice = settings?.current_exercice ?? "";
  const members = exercice ? await safe(getTeamMembers(exercice), []) : [];
  const bureau = members.filter((member) => member.role !== "CC");
  const excludedHeadings = new Set([
    "Comment le club est organisé",
    "Les instances",
  ]);
  const publicBlocks: typeof page.body = [];
  let excludeSection = false;
  for (const block of page.body) {
    if (block.type === "heading") {
      excludeSection = excludedHeadings.has(block.value);
      if (!excludeSection) publicBlocks.push(block);
    } else if (!excludeSection) {
      publicBlocks.push(block);
    }
  }
  return (
    <>
      <PageHeader
        eyebrow="Le Club"
        title={page.title}
        lede="Association des élèves du domaine industriel de l'EMIG, à Niamey."
      />
      <div className="container page-body">
        {publicBlocks.length > 0 ? (
          <div className="prose">
            <Stream blocks={publicBlocks} />
          </div>
        ) : null}
      </div>
      <Section index="01" title="Notre équipe">
        {bureau.length > 0 ? (
          <ul className="team-grid">
            {bureau.map((member) => (
              <Person key={member.id} member={member} />
            ))}
          </ul>
        ) : (
          <EmptyState title="La composition de l’équipe sera publiée prochainement.">
            Les noms et photos ne sont affichés qu&apos;avec l&apos;accord des personnes concernées.
          </EmptyState>
        )}
      </Section>
    </>
  );
}

function Person({ member }: { member: TeamMember }) {
  return (
    <li className="person">
      {member.photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- fixed-size WebP rendition from the CMS
        <img
          className="person__photo"
          src={member.photo.full_url ?? member.photo.url}
          width={member.photo.width}
          height={member.photo.height}
          alt={`Portrait de ${member.display_name}`}
          loading="lazy"
          decoding="async"
        />
      ) : (
        <div className="person__monogram" aria-hidden="true">
          {initials(member.display_name)}
        </div>
      )}
      <div>
        <h3 style={{ fontSize: "var(--fs-md)" }}>{member.display_name}</h3>
        <p className="person__role">{member.role_label}</p>
      </div>
    </li>
  );
}

export async function BureauView({ page }: { page: PageOf<"pages.BureauPage"> }) {
  const settings = await safe(getSiteSettings(), null);
  const exercice = settings?.current_exercice ?? "";
  const members = exercice ? await safe(getTeamMembers(exercice), []) : [];
  const bureau = members.filter((m) => m.role !== "CC");
  const control = members.filter((m) => m.role === "CC");
  return (
    <>
      <PageHeader eyebrow={exercice ? `Exercice ${exercice}` : "Le Club"} title={page.title} lede={page.intro}>
        <Breadcrumbs items={[{ label: "Le Club", href: "/le-club" }, { label: page.title }]} />
      </PageHeader>
      <Section index="01" title="Bureau exécutif">
        {bureau.length > 0 ? (
          <ul className="grid-3">
            {bureau.map((member) => (
              <Person key={member.id} member={member} />
            ))}
          </ul>
        ) : (
          <EmptyState title="La composition du bureau sera publiée prochainement.">
            Les noms et photos ne sont affichés qu&apos;avec l&apos;accord des personnes concernées.
          </EmptyState>
        )}
      </Section>
      {control.length > 0 ? (
        <Section index="02" title="Organe de contrôle des comptes">
          <ul className="grid-3">
            {control.map((member) => (
              <Person key={member.id} member={member} />
            ))}
          </ul>
        </Section>
      ) : null}
    </>
  );
}

export async function CommissionIndexView({ page }: { page: PageOf<"pages.CommissionIndexPage"> }) {
  const commissions = await safe(getPages("pages.CommissionPage"), []);
  return (
    <>
      <PageHeader eyebrow="Le Club" title={page.title} lede={page.intro}>
        <Breadcrumbs items={[{ label: "Le Club", href: "/le-club" }, { label: page.title }]} />
      </PageHeader>
      <div className="container page-body">
        {commissions.length > 0 ? (
          <ul className="grid-3">
            {commissions.map((c) => (
              <li key={c.id}>
                <div className="card">
                  <span className="big-acronym">{c.acronym}</span>
                  <h2>
                    <Link href={`/${c.html_path}`}>{c.full_name}</Link>
                  </h2>
                  <p>Rattachée au {c.attached_to}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Aucune commission publiée pour le moment." />
        )}
      </div>
    </>
  );
}

export function CommissionView({ page }: { page: PageOf<"pages.CommissionPage"> }) {
  return (
    <>
      <PageHeader eyebrow={`Commission ${page.acronym}`} title={page.full_name}>
        <Breadcrumbs
          items={[
            { label: "Le Club", href: "/le-club" },
            { label: "Commissions", href: "/le-club/commissions" },
            { label: page.acronym },
          ]}
        />
      </PageHeader>
      <div className="container page-body">
        <div className="split">
          {page.mission ? (
            <div className="prose" dangerouslySetInnerHTML={{ __html: page.mission }} />
          ) : (
            <EmptyState title="La mission de cette commission sera publiée prochainement." />
          )}
          <aside className="aside-box">
            <h2>En bref</h2>
            <dl>
              <dt>Sigle</dt>
              <dd>{page.acronym}</dd>
              <dt>Rattachement</dt>
              <dd>{page.attached_to}</dd>
            </dl>
          </aside>
        </div>
      </div>
    </>
  );
}

export function HeroImage({ page }: { page: PageOf<"pages.HomePage"> }) {
  return page.hero_image ? <Img image={page.hero_image} alt="" priority /> : null;
}
