import { describe, expect, it } from "vitest";

process.env.CMS_ORIGIN = "https://cms.example.org";
const { default: config } = await import("../next.config");

type Rule = { source: string; headers: { key: string; value: string }[] };
const rules = (await config.headers!()) as Rule[];

/** Which header values apply to a path (Next.js uses path-to-regexp; we emulate the two shapes). */
function headersFor(path: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const rule of rules) {
    const applies =
      rule.source === "/:path*" ||
      rule.source === path ||
      (rule.source.startsWith("/((?!") && new RegExp(`^${rule.source.replace(/^\//, "/").replace(/\(\?!/, "(?!")}$`).test(path));
    if (applies) for (const h of rule.headers) out[h.key] = h.value;
  }
  return out;
}

describe("security headers", () => {
  it("forbids framing everywhere except the preview routes", () => {
    for (const path of ["/", "/le-club", "/api/revalidate", "/contact"]) {
      expect(headersFor(path)["X-Frame-Options"], path).toBe("DENY");
    }
    for (const path of ["/preview", "/api/preview"]) {
      expect(headersFor(path)["X-Frame-Options"], path).toBeUndefined();
    }
  });

  it("lets only the CMS admin embed the preview", () => {
    for (const path of ["/preview", "/api/preview"]) {
      expect(headersFor(path)["Content-Security-Policy"]).toBe(
        "frame-ancestors 'self' https://cms.example.org",
      );
    }
    expect(headersFor("/")["Content-Security-Policy"]).toBeUndefined();
  });

  it("always sets nosniff and a referrer policy", () => {
    expect(headersFor("/")["X-Content-Type-Options"]).toBe("nosniff");
    expect(headersFor("/preview")["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
  });
});
