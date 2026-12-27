import { isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomeView } from "@/views/home";
import type { HomePage } from "@/lib/schemas";
import { fixture, stubCms } from "./helpers";

async function html(node: ReactNode): Promise<string> {
  if (isValidElement(node) && typeof node.type === "function") {
    const element = node as ReactElement<Record<string, unknown>>;
    const output = await (element.type as (props: unknown) => ReactNode | Promise<ReactNode>)(element.props);
    return html(output);
  }
  return renderToStaticMarkup(<>{node}</>);
}

afterEach(() => vi.unstubAllGlobals());

describe("CMS-driven homepage", () => {
  it("uses CMS media and keeps unpublished sections and actions unlinked", async () => {
    const page: HomePage = {
      ...(fixture("page-home") as HomePage),
      hero_image: {
        src: "https://cms.test/media/hero.webp",
        width: 1440,
        height: 900,
        srcset: [{ url: "https://cms.test/media/hero-small.webp", width: 480 }],
      },
    };
    const empty = { meta: { total_count: 0 }, items: [] };
    stubCms({
      "list-nav": {
        meta: { total_count: 3 },
        items: ["le-club", "cellule-innovation", "lerm-azimut-cgi"].map((path, id) => ({
          id,
          title: path,
          meta: { html_url: `http://localhost/${path}/` },
        })),
      },
      "list-events": empty,
      "list-news": empty,
      "list-projects": empty,
      "list-partners": empty,
    });
    const out = await html(<HomeView page={page} />);
    expect(out).toContain('src="/images/hero-conference.webp"');
    expect(out).toContain('src="/images/hero-workshop.webp"');
    expect(out).toContain('src="/images/hero-innovation.webp"');
    expect(out).toContain("Innovation");
    expect(out).toContain("Rigueur");
    expect(out).toContain("Performance");
    expect(out).toContain("Découvrir le club");
    expect(out).toContain("Explorer nos activités");
    expect(out).toContain("LERM AZIMUT-CGI");
    expect(out).toContain("Aucun événement à venir");
    expect(out).toContain("Aucun projet publié");
    expect(out).toContain("Aucune actualité publiée");
    expect(out).not.toContain('href="/contact"');
    expect(out).not.toContain('href="/projets"');
  });

  it("shows partner names only from the public CMS response", async () => {
    const partners = fixture("list-partners") as { items: Array<Record<string, unknown>> };
    stubCms({
      "list-partners": {
        ...partners,
        items: [
          {
            ...partners.items[0],
            logo: {
              url: "https://cms.test/media/partner.webp",
              full_url: "https://cms.test/media/partner.webp",
              width: 320,
              height: 160,
              alt: "",
            },
          },
        ],
      },
    });
    const out = await html(<HomeView page={fixture("page-home") as HomePage} />);
    expect(out).toContain("partner-marquee");
    expect(out).toContain("Structure de test");
    expect(out).toContain('src="/images/hero-conference.webp"');
  });
});
