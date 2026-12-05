import { describe, expect, it } from "vitest";
import {
  eventPageSchema,
  listSchema,
  newsPageSchema,
  pageSchemas,
  partnerSchema,
  siteSettingsSchema,
  teamMemberSchema,
  type PageType,
} from "@/lib/schemas";
import { fixture, fixtureNames } from "./helpers";

describe("contract with the real backend payloads", () => {
  const pageFixtures = fixtureNames("page-");

  it.each(pageFixtures)("accepts %s", (name) => {
    const data = fixture(name) as { meta: { type: PageType } };
    const schema = pageSchemas[data.meta.type];
    expect(schema, `no schema for ${data.meta.type}`).toBeDefined();
    expect(schema.safeParse(data).error).toBeUndefined();
  });

  it("covers every page type the frontend knows", () => {
    const seen = new Set(
      pageFixtures.map((n) => (fixture(n) as { meta: { type: string } }).meta.type),
    );
    expect([...seen].sort()).toEqual(Object.keys(pageSchemas).sort());
  });

  it("accepts lists and snippets", () => {
    expect(listSchema(eventPageSchema).parse(fixture("list-events")).items).toHaveLength(1);
    expect(listSchema(newsPageSchema).parse(fixture("list-news")).items).toHaveLength(1);
    expect(listSchema(teamMemberSchema).parse(fixture("list-team-members")).items).toHaveLength(1);
    expect(listSchema(partnerSchema).parse(fixture("list-partners")).items).toHaveLength(1);
    expect(siteSettingsSchema.parse(fixture("site-settings")).email).toContain("@");
  });

  it("exposes the facts decided by the club", () => {
    const ci = pageSchemas["pages.InitiativePage"].parse(fixture("page-initiative-ci"));
    expect(ci.tagline).toBe("De l'idée à l'innovation");
    const lerm = pageSchemas["pages.InitiativePage"].parse(fixture("page-initiative-lerm"));
    expect(lerm.official_name).toContain("AZIMUT");
    const settings = siteSettingsSchema.parse(fixture("site-settings"));
    expect([settings.phone_primary, settings.phone_secondary]).toEqual(["81509879", "89558380"]);
  });

  it("never receives internal fields", () => {
    const news = fixture("page-news") as Record<string, unknown>;
    for (const field of ["owner", "path", "depth", "host_partner", "related_event"]) {
      expect(news).not.toHaveProperty(field);
    }
    const members = fixture("list-team-members") as { items: Record<string, unknown>[] };
    expect(members.items[0]).not.toHaveProperty("publication_consent");
  });
});

describe("rejection of malformed payloads", () => {
  it("rejects an unknown event status", () => {
    const bad = { ...(fixture("page-event") as object), status: "MAYBE" };
    expect(eventPageSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects an invalid datetime", () => {
    const bad = { ...(fixture("page-event") as object), start_datetime: "demain" };
    expect(eventPageSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects an unknown StreamField block", () => {
    const news = fixture("page-news") as { body: unknown[] };
    const bad = { ...news, body: [...news.body, { type: "video", value: "x" }] };
    expect(newsPageSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects a missing required field", () => {
    const bad = { ...(fixture("page-news") as Record<string, unknown>) };
    delete bad.title;
    expect(newsPageSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects an invalid exercice format", () => {
    const member = (fixture("list-team-members") as { items: object[] }).items[0];
    expect(teamMemberSchema.safeParse({ ...member, exercice: "2026" }).success).toBe(false);
  });
});
