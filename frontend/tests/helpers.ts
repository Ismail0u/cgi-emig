import { readFileSync, readdirSync } from "node:fs";
import { vi } from "vitest";

const dir = new URL("./fixtures/", import.meta.url);

export const fixture = (name: string): unknown =>
  JSON.parse(readFileSync(new URL(`${name}.json`, dir), "utf8"));

export const fixtureNames = (prefix: string): string[] =>
  readdirSync(dir)
    .filter((f) => f.startsWith(prefix) && f.endsWith(".json"))
    .map((f) => f.replace(/\.json$/, ""));

export const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

/** Stub `fetch` so API calls resolve to the recorded backend payloads. */
export function stubCms(overrides: Record<string, unknown> = {}) {
  process.env.CMS_API_URL = "http://cms.test/api/v2";
  const routes: [RegExp, string][] = [
    [/\/site-settings\//, "site-settings"],
    [/\/team-members\//, "list-team-members"],
    [/\/partners\//, "list-partners"],
    [/show_in_menus=true/, "list-nav"],
    [/type=pages\.EventPage/, "list-events"],
    [/type=pages\.NewsPage/, "list-news"],
    [/type=pages\.ProjectPage/, "list-projects"],
    [/type=pages\.CommissionPage/, "list-commissions"],
    [/type=pages\.InitiativePage/, "list-initiatives"],
  ];
  const mock = vi.fn(async (url: string) => {
    for (const [pattern, name] of routes) {
      if (pattern.test(url)) return reply(name in overrides ? overrides[name] : fixture(name));
    }
    return reply({ message: "not found" }, 404);
  });
  vi.stubGlobal("fetch", mock);
  return mock;
}
