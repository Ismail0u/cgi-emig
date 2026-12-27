import { describe, expect, it } from "vitest";
import { dateParts, formatDate, formatTime, formatWhen, initials, isUpcoming } from "@/lib/format";
import { FOOTER_NAV, MAIN_NAV, visible } from "@/lib/nav";
import {
  canonicalUrl,
  eventJsonLd,
  organizationJsonLd,
  pageMetadata,
} from "@/lib/seo";
import { verifySignature } from "@/lib/signature";
import { TAG_PATTERN, tags } from "@/lib/tags";
import { createHmac } from "node:crypto";
import robots from "@/app/robots";
import { fixture } from "./helpers";
import type { AnyPage } from "@/lib/schemas";

describe("dates (Africa/Niamey, French)", () => {
  it("formats date and time", () => {
    expect(formatDate("2027-01-29T00:00:00+01:00")).toBe("vendredi 29 janvier 2027");
    expect(formatTime("2027-01-29T15:30:00+01:00")).toBe("15 h 30");
    expect(dateParts("2027-05-19T00:00:00+01:00")).toEqual({ day: "19", month: "mai", year: "2027" });
  });

  it("shows the hour only when it is known", () => {
    expect(formatWhen("2027-01-29T00:00:00+01:00", null, false)).toBe("vendredi 29 janvier 2027");
    expect(formatWhen("2027-01-29T15:30:00+01:00", "2027-01-29T17:00:00+01:00", true)).toBe(
      "vendredi 29 janvier 2027, à 15 h 30, jusqu'à 17 h 00",
    );
  });

  it("keeps an event upcoming during its day", () => {
    const now = new Date("2027-01-29T20:00:00+01:00");
    expect(isUpcoming("2027-01-29T00:00:00+01:00", now)).toBe(true);
    expect(isUpcoming("2027-01-27T00:00:00+01:00", now)).toBe(false);
  });

  it("builds monogram initials", () => {
    expect(initials("Aminata Seydou Kone")).toBe("AS");
  });
});

describe("navigation", () => {
  it("only shows live pages, in the declared order", () => {
    const live = new Set(["evenements", "le-club", "contact"]);
    expect(visible(MAIN_NAV, live).map((e) => e.path)).toEqual(["le-club", "evenements"]);
    expect(visible(FOOTER_NAV, new Set()).length).toBe(0);
  });
});

describe("tags contract with the backend", () => {
  it("matches the strings produced by apps/core/revalidation.py", () => {
    expect(tags.path("/le-club/commissions/cim/")).toBe("path:le-club/commissions/cim");
    expect(tags.path("")).toBe("path:");
    expect(tags.index("pages.CommissionPage")).toBe("index:pages.CommissionPage");
    expect([tags.nav, tags.settings, tags.team, tags.partners]).toEqual([
      "nav",
      "settings",
      "snippet:team",
      "snippet:partner",
    ]);
  });

  it("accepts every tag the backend emits and nothing weird", () => {
    for (const tag of ["path:", "path:le-club", "index:pages.EventPage", "nav", "snippet:team"]) {
      expect(TAG_PATTERN.test(tag) || tag === "path:").toBe(true);
    }
    expect(TAG_PATTERN.test("a b")).toBe(false);
    expect(TAG_PATTERN.test("x".repeat(201))).toBe(false);
  });
});

describe("signature", () => {
  const sign = (body: string, secret: string) =>
    "sha256=" + createHmac("sha256", secret).update(body).digest("hex");

  it("accepts a valid signature and rejects the rest", () => {
    expect(verifySignature("{}", sign("{}", "s"), "s")).toBe(true);
    expect(verifySignature("{}", sign("{}", "other"), "s")).toBe(false);
    expect(verifySignature("{}x", sign("{}", "s"), "s")).toBe(false);
    expect(verifySignature("{}", null, "s")).toBe(false);
    expect(verifySignature("{}", "sha256=short", "s")).toBe(false);
    expect(verifySignature("{}", sign("{}", ""), "")).toBe(false);
  });
});

describe("seo", () => {
  it("blocks previews and APIs from crawling and publishes the sitemap", () => {
    process.env.SITE_URL = "https://cgi.example.org";
    const result = robots();
    expect(result.rules).toMatchObject({
      userAgent: "*",
      allow: "/",
      disallow: ["/preview", "/api/", "/internal/"],
    });
    expect(result.sitemap).toBe("https://cgi.example.org/sitemap.xml");
  });
  it("builds canonical URLs", () => {
    process.env.SITE_URL = "https://cgi.example.org/";
    expect(canonicalUrl("")).toBe("https://cgi.example.org");
    expect(canonicalUrl("/le-club/")).toBe("https://cgi.example.org/le-club");
  });

  it("builds metadata and honours noindex", () => {
    process.env.SITE_URL = "https://cgi.example.org";
    const page = fixture("page-news") as AnyPage;
    const meta = pageMetadata(page);
    expect(meta.title).toBe("Actualité de test");
    expect(meta.alternates?.canonical).toBe("https://cgi.example.org/actualites/actualite-test");
    expect(meta.robots).toBeUndefined();
    expect(pageMetadata({ ...page, noindex: true }).robots).toEqual({ index: false, follow: false });
  });

  it("builds Organization and Event JSON-LD with real facts", () => {
    process.env.SITE_URL = "https://cgi.example.org";
    const settings = fixture("site-settings") as Parameters<typeof organizationJsonLd>[0];
    const organization = organizationJsonLd(settings);
    expect(organization["@type"]).toBe("Organization");
    expect(organization.name).toBe("Club Génie Industriel de l'EMIG");
    expect(organization.address?.addressLocality).toBe("Niamey");

    const event = fixture("page-event") as Parameters<typeof eventJsonLd>[0];
    const jsonLd = eventJsonLd(event);
    expect(jsonLd["@type"]).toBe("Event");
    expect(jsonLd.name).toBe("Visite de test");
    expect(jsonLd.startDate).toBe(event.start_datetime);
  });

  it("uses a default share image when a page has no image", () => {
    process.env.SITE_URL = "https://cgi.example.org";
    const page = fixture("page-news") as AnyPage;
    const meta = pageMetadata({ ...page, og_image: null });
    expect(meta.openGraph?.images).toContainEqual({
      url: "https://cgi.example.org/share-image.svg",
      width: 1200,
      height: 630,
    });
  });
});
