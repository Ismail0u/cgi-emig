import Link from "next/link";
import { Stream } from "@/components/Stream";
import { PageHeader } from "@/components/ui";
import type { PageOf } from "@/lib/schemas";

export function InitiativeView({ page }: { page: PageOf<"pages.InitiativePage"> }) {
  const acronym = page.key === "CI_CGI" ? "CI-CGI" : "LERM AZIMUT-CGI";
  return (
    <>
      <PageHeader eyebrow="Initiative du club" title={page.official_name} lede={page.mission}>
        {page.tagline ? (
          <p style={{ marginTop: "var(--s-5)", fontSize: "var(--fs-lg)", fontWeight: 800, color: "var(--c-blue)" }}>
            {page.tagline}
          </p>
        ) : null}
      </PageHeader>
      <div className="container page-body">
        <div className="split">
          <Stream blocks={page.body} />
          <aside className="aside-box" aria-label="Contact">
            <h2>{acronym}</h2>
            <p>Une question, une idée, une proposition de soutien ?</p>
            <Link className="btn" href="/contact">
              Écrire au Bureau
            </Link>
          </aside>
        </div>
      </div>
    </>
  );
}
