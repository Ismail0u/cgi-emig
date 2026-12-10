import Link from "next/link";
import { Stream } from "@/components/Stream";
import { PageHeader, safe } from "@/components/ui";
import { getNavigationPaths, getSiteSettings } from "@/lib/api";
import type { PageOf } from "@/lib/schemas";

export async function InitiativeView({ page }: { page: PageOf<"pages.InitiativePage"> }) {
  const acronym = page.key === "CI_CGI" ? "CI-CGI" : "LERM AZIMUT-CGI";
  const [paths, settings] = await Promise.all([
    safe(getNavigationPaths(), new Map<string, string>()),
    safe(getSiteSettings(), null),
  ]);
  const live = new Set(paths.keys());
  const contactHref = live.has("contact") ? "/contact" : settings?.email ? `mailto:${settings.email}` : null;
  return (
    <div className={`initiative-page initiative-page--${page.key === "CI_CGI" ? "ci" : "lerm"}`}>
      <PageHeader eyebrow="Initiative du club" title={page.official_name} lede={page.mission}>
        {page.tagline ? (
          <p className="initiative__tagline">
            {page.tagline}
          </p>
        ) : null}
        <p className="initiative__mark" aria-hidden="true">{acronym}</p>
      </PageHeader>
      <div className="container page-body">
        <div className="split">
          <Stream blocks={page.body} />
          <aside className="aside-box initiative__aside" aria-label="Contact">
            <h2>{acronym}</h2>
            <p>Une question, une idée, une proposition de soutien ?</p>
            {contactHref ? contactHref.startsWith("mailto:") ? (
              <a className="btn" href={contactHref}>Écrire au Bureau</a>
            ) : (
              <Link className="btn" href={contactHref}>Écrire au Bureau</Link>
            ) : null}
          </aside>
        </div>
      </div>
    </div>
  );
}
