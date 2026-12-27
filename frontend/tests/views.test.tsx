import { isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Stream } from "@/components/Stream";
import { SiteFooter, SiteHeader } from "@/components/Site";
import NotFound from "@/app/not-found";
import type { AnyPage, PageType } from "@/lib/schemas";
import { pageSchemas } from "@/lib/schemas";
import { EventRows } from "@/views/lists";
import { PageView, renderPage } from "@/views/registry";
import { fixture, fixtureNames, stubCms } from "./helpers";

/** Server components may be async: resolve them, then render the (synchronous) tree. */
async function html(node: ReactNode): Promise<string> {
  if (isValidElement(node) && typeof node.type === "function") {
    const element = node as ReactElement<Record<string, unknown>>;
    const output = await (element.type as (props: unknown) => ReactNode | Promise<ReactNode>)(element.props);
    return html(output);
  }
  return renderToStaticMarkup(<>{node}</>);
}

const { connection, pathname } = vi.hoisted(() => ({
  connection: vi.fn(async () => {}),
  pathname: vi.fn(() => "/"),
}));
vi.mock("next/server", () => ({ connection }));
vi.mock("next/navigation", () => ({ usePathname: pathname }));

afterEach(() => {
  vi.unstubAllGlobals();
  connection.mockClear();
  pathname.mockReturnValue("/");
});

describe("every page type renders from real backend payloads", () => {
  it.each(fixtureNames("page-"))("%s: one h1, no leaked placeholders", async (name) => {
    stubCms();
    const page = fixture(name) as AnyPage;
    expect(pageSchemas[page.meta.type as PageType].safeParse(page).success).toBe(true);
    const out = await html(renderPage(page));
    expect(out.match(/<h1[ >]/g)?.length, name).toBe(1);
    expect(out).not.toMatch(/undefined|\[object Object\]|NaN/);
    // Heading levels never skip (WCAG 1.3.1 / axe "heading-order"): h1 -> h2 -> h3, not h1 -> h3.
    const levels = [...out.matchAll(/<h([1-6])[ >]/g)].map((m) => Number(m[1]));
    levels.forEach((level, i) => {
      if (i > 0) expect(level, `${name}: h${levels[i - 1]} then h${level}`).toBeLessThanOrEqual((levels[i - 1] ?? 0) + 1);
    });
  });
});

describe("contact form", () => {
  it("renders a native POST form", async () => {
    stubCms();
    const page = fixture("page-contact") as AnyPage;
    const out = await html(renderPage(page));
    expect(out).toContain('action="/api/contact"');
    expect(out).toContain('method="post"');
    expect(out).toContain('name="name"');
    expect(out).toContain('name="email"');
    expect(out).toContain('name="category"');
    expect(out).toContain('name="message"');
    expect(out).toContain('name="website"');
  });

  it("announces a submission status with aria-live", async () => {
    stubCms();
    const page = fixture("page-contact") as AnyPage;
    const out = await html(<PageView page={page} status="success" />);
    expect(out).toContain('role="status"');
    expect(out).toContain('aria-live="polite"');
    expect(out).toContain("Votre message a bien été envoyé.");
  });
});

describe("404 page", () => {
  it("offers a clear return link", async () => {
    const out = await html(<NotFound />);
    expect(out).toContain("Cette page n&#x27;existe pas");
    expect(out).toContain('href="/"');
  });
});

describe("blocks", () => {
  it("renders steps, pillars, images with alt text and decorative images without", () => {
    const ci = fixture("page-initiative-ci") as { body: Parameters<typeof Stream>[0]["blocks"] };
    const out = renderToStaticMarkup(<Stream blocks={ci.body} />);
    expect(out).toContain('<ol class="steps">');
    expect(out).toContain("Appel à projets");

    const news = fixture("page-news") as { body: Parameters<typeof Stream>[0]["blocks"] };
    const withImage = renderToStaticMarkup(<Stream blocks={news.body} />);
    expect(withImage).toContain('alt="Vue"');
    expect(withImage).toContain('loading="lazy"');
    expect(withImage).toMatch(/width="1440" height="720"/);
    expect(withImage).toContain("<figcaption>Légende</figcaption>");

    const decorative = news.body.map((b) =>
      b.type === "image" ? { ...b, value: { ...b.value, decorative: true } } : b,
    );
    expect(renderToStaticMarkup(<Stream blocks={decorative} />)).toContain('alt=""');
  });
});

describe("honesty of event lists", () => {
  it("labels the status of each event and links to its page", () => {
    const events = (fixture("list-events") as { items: Parameters<typeof EventRows>[0]["events"] }).items;
    const out = renderToStaticMarkup(<EventRows events={events} />);
    expect(out).toContain("Confirmé");
    expect(out).toContain('href="/evenements/visite-test"');
    const proposed = events.map((e) => ({ ...e, status: "PROPOSED" as const }));
    expect(renderToStaticMarkup(<EventRows events={proposed} />)).toContain("Date souhaitée, à confirmer");
  });
});

describe("empty states instead of invented content", () => {
  it("event index without events says so", async () => {
    stubCms({ "list-events": { meta: { total_count: 0 }, items: [] } });
    const out = await html(renderPage(fixture("page-event-index") as AnyPage));
    expect(out).toContain("Aucun événement à venir pour le moment.");
  });

  it("bureau without published members explains the consent rule", async () => {
    stubCms({ "list-team-members": { meta: { total_count: 0 }, items: [] } });
    const out = await html(renderPage(fixture("page-bureau") as AnyPage));
    expect(out).toContain("La composition du bureau sera publiée prochainement.");
  });

  it("projects and partners explain why the list is empty", async () => {
    stubCms({
      "list-projects": { meta: { total_count: 0 }, items: [] },
      "list-partners": { meta: { total_count: 0 }, items: [] },
    });
    expect(await html(renderPage(fixture("page-project-index") as AnyPage))).toContain("Aucun projet publié");
    expect(await html(renderPage(fixture("page-partners") as AnyPage))).toContain("avec leur accord écrit");
  });
});

describe("navigation reflects live content (reduced V1 emerges from the CMS)", () => {
  const nav = (paths: string[]) => ({
    meta: { total_count: paths.length },
    items: paths.map((p, i) => ({
      id: i + 1,
      title: p,
      meta: { html_url: `http://localhost/${p}/` },
    })),
  });

  it("shows only live pages, plus Contact", async () => {
    stubCms({ "list-nav": nav(["le-club", "evenements", "contact"]) });
    const out = await html(await SiteHeader());
    expect(out).toContain('href="/le-club"');
    expect(out).toContain('href="/evenements"');
    expect(out).toContain('href="/contact"');
    expect(out).not.toContain('href="/projets"');
    expect(out).not.toContain('href="/actualites"');
  });

  it("marks the current page and its parent in both navigation menus", async () => {
    pathname.mockReturnValue("/le-club/bureau");
    stubCms({ "list-nav": nav(["le-club", "cellule-innovation", "lerm-azimut-cgi"]) });
    const out = await html(await SiteHeader());
    expect(out.match(/aria-current="page"/g) ?? []).toHaveLength(2);
  });

  it("falls back to the brand alone when the CMS is down", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
    const out = await html(await SiteHeader());
    expect(out).toContain("Club Génie Industriel");
    expect(out).not.toContain('href="/le-club"');
  });

  it("opts out of caching whenever a CMS call fails, so an error state is never stored", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
    await html(await SiteHeader());
    expect(connection).toHaveBeenCalled();
    connection.mockClear();
    stubCms();
    await html(await SiteHeader());
    expect(connection).not.toHaveBeenCalled();
  });

  it("footer shows the official contact details", async () => {
    stubCms();
    const out = await html(await SiteFooter());
    expect(out).toContain("club.industriel.emig@gmail.com");
    expect(out).toContain("tel:+22781509879");
    expect(out).toContain("tel:+22789558380");
  });
});
