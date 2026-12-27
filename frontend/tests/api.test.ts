import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ApiContractError,
  ApiError,
  getNavigationPaths,
  getPageByPath,
  getPages,
  getPreviewPage,
  getSitemapPages,
  getSingleton,
  getSiteSettings,
  getTeamMembers,
} from "@/lib/api";
import { tags } from "@/lib/tags";
import { fixture, reply, stubCms } from "./helpers";

const fetchMock = vi.fn();

beforeEach(() => {
  process.env.CMS_API_URL = "http://cms.test/api/v2/";
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

type Init = RequestInit & { next?: { tags: string[]; revalidate: number } };

describe("api client", () => {
  it("builds the URL, sends cache tags and a TTL, and validates the payload", async () => {
    fetchMock.mockResolvedValue(reply(fixture("site-settings")));
    const settings = await getSiteSettings();
    expect(settings.phone_primary).toBe("81509879");
    const [url, init] = fetchMock.mock.calls[0] as [string, Init];
    expect(url).toBe("http://cms.test/api/v2/site-settings/");
    expect(init.next).toEqual({ tags: [tags.settings], revalidate: 300 });
  });

  it("encodes the exercice parameter", async () => {
    fetchMock.mockResolvedValue(reply(fixture("list-team-members")));
    await getTeamMembers("2026-2027");
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "http://cms.test/api/v2/team-members/?exercice=2026-2027",
    );
  });

  it("resolves a page by path, tags it by path, and picks the schema from meta.type", async () => {
    fetchMock.mockResolvedValue(reply(fixture("page-commission")));
    const page = await getPageByPath("/le-club/commissions/cim/");
    expect(page.meta.type).toBe("pages.CommissionPage");
    expect(fetchMock.mock.calls[0]?.[0]).toContain("html_path=le-club%2Fcommissions%2Fcim");
    expect((fetchMock.mock.calls[0]?.[1] as Init).next?.tags).toEqual(["path:le-club/commissions/cim"]);
  });

  it("lists pages of one type with an index tag", async () => {
    fetchMock.mockResolvedValue(reply(fixture("list-events")));
    const events = await getPages("pages.EventPage", { order: "start_datetime" });
    expect(events[0]?.host_partner_public?.name).toBe("Structure de test");
    expect((fetchMock.mock.calls[0]?.[1] as Init).next?.tags).toEqual(["index:pages.EventPage"]);
    expect(fetchMock.mock.calls[0]?.[0]).toContain("order=start_datetime");
  });

  it("returns the first page of a singleton type", async () => {
    fetchMock.mockResolvedValue(reply({ meta: { total_count: 0 }, items: [] }));
    expect(await getSingleton("pages.HomePage")).toBeNull();
  });

  it("derives navigation paths from the html_url of live structural pages", async () => {
    fetchMock.mockResolvedValue(reply(fixture("list-nav")));
    const paths = await getNavigationPaths();
    expect(paths.get("le-club")).toBe("Le Club");
    expect(paths.has("le-club/bureau")).toBe(true);
    expect((fetchMock.mock.calls[0]?.[1] as Init).next?.tags).toEqual([tags.nav]);
  });

  it("lists sitemap pages and removes noindex pages", async () => {
    fetchMock.mockImplementation(async (url: string) => {
      if (url.includes("type=pages.NewsPage")) {
        const visible = fixture("list-news") as { items: Array<Record<string, unknown>> };
        return reply({
          meta: { total_count: 2 },
          items: [
            visible.items[0],
            { ...visible.items[0], id: 999, html_path: "actualites/interdit", noindex: true },
          ],
        });
      }
      return reply({ meta: { total_count: 0 }, items: [] });
    });
    const pages = await getSitemapPages();
    expect(pages.every((page) => !page.noindex)).toBe(true);
    expect(pages.map((page) => page.html_path)).toContain("actualites/actualite-test");
    expect(pages.map((page) => page.html_path)).not.toContain("actualites/interdit");
  });

  it("never caches the preview request", async () => {
    fetchMock.mockResolvedValue(reply(fixture("page-commission")));
    await getPreviewPage("pages.commissionpage", "tok.en");
    const [url, init] = fetchMock.mock.calls[0] as [string, Init];
    expect(url).toContain("/page-preview/?content_type=pages.commissionpage&token=tok.en");
    expect(init.cache).toBe("no-store");
    expect(init.next).toBeUndefined();
  });

  it("rewrites Wagtail find redirects to the private CMS origin", async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(null, {
          status: 302,
          headers: { location: "http://cms.localhost/api/v2/pages/4/?" },
        }),
      )
      .mockResolvedValueOnce(reply(fixture("page-about")));
    const page = await getPageByPath("le-club");
    expect(page.title).toBe("Le Club");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1]?.[0]).toBe("http://cms.test/api/v2/pages/4/");
  });

  it("raises ApiError with the status on HTTP failure", async () => {
    fetchMock.mockResolvedValue(reply({ message: "not found" }, 404));
    await expect(getPageByPath("nope")).rejects.toMatchObject({ status: 404 });
  });

  it("raises ApiError when the CMS is unreachable", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    await expect(getSiteSettings()).rejects.toBeInstanceOf(ApiError);
  });

  it("raises ApiContractError when the payload drifts from the contract", async () => {
    fetchMock.mockResolvedValue(reply({ club_name: 42 }));
    await expect(getSiteSettings()).rejects.toBeInstanceOf(ApiContractError);
  });

  it("rejects a page type the frontend does not know", async () => {
    fetchMock.mockResolvedValue(reply({ id: 1, meta: { type: "pages.Mystery" } }));
    await expect(getPageByPath("x")).rejects.toThrow(/Unknown page type/);
  });
});

describe("stubbed CMS", () => {
  it("routes requests to the recorded payloads", async () => {
    stubCms();
    expect((await getSiteSettings()).email).toContain("@");
  });
});
