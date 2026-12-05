import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api";

const { enable, disable, getPreviewPage } = vi.hoisted(() => ({
  enable: vi.fn(),
  disable: vi.fn(),
  getPreviewPage: vi.fn(),
}));
vi.mock("next/headers", () => ({ draftMode: async () => ({ enable, disable, isEnabled: true }) }));
vi.mock("@/lib/api", async (original) => ({
  ...(await original<typeof import("@/lib/api")>()),
  getPreviewPage,
}));

const { GET } = await import("@/app/api/preview/route");
const { GET: EXIT } = await import("@/app/api/preview/exit/route");

const TOKEN = "id=7:1xUJrN:4bK_GfO6sSaL5tq1br2y2HxdaFYZqtnbaFQsV6BsQmQ";
const request = (qs: string) => new Request(`http://0.0.0.0:3000/api/preview?${qs}`);

beforeEach(() => {
  enable.mockReset();
  disable.mockReset();
  getPreviewPage.mockReset();
  process.env.SITE_URL = "https://www.example.org";
});

describe("GET /api/preview", () => {
  it("validates the token, enables Draft Mode and redirects to the PUBLIC origin", async () => {
    getPreviewPage.mockResolvedValue({});
    const res = await GET(request(`content_type=pages.newspage&token=${encodeURIComponent(TOKEN)}`));
    expect(res.status).toBe(307);
    const location = new URL(res.headers.get("location") ?? "");
    expect(location.origin).toBe("https://www.example.org");
    expect(location.pathname).toBe("/preview");
    expect(location.searchParams.get("token")).toBe(TOKEN);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(enable).toHaveBeenCalledOnce();
  });

  it("refuses an invalid or expired token without enabling Draft Mode", async () => {
    getPreviewPage.mockRejectedValue(new ApiError("CMS answered 404", 404, "x"));
    const res = await GET(request(`content_type=pages.newspage&token=${encodeURIComponent(TOKEN)}`));
    expect(res.status).toBe(401);
    expect(enable).not.toHaveBeenCalled();
  });

  it.each([
    "content_type=pages.newspage",
    "token=abcdefghijkl",
    "content_type=../../etc&token=abcdefghijkl",
    `content_type=pages.newspage&token=${"x".repeat(301)}`,
  ])("rejects a malformed request (%s) before calling the CMS", async (qs) => {
    expect((await GET(request(qs))).status).toBe(400);
    expect(getPreviewPage).not.toHaveBeenCalled();
    expect(enable).not.toHaveBeenCalled();
  });
});

describe("GET /api/preview/exit", () => {
  it("disables Draft Mode and returns to the public home page", async () => {
    const res = await EXIT();
    expect(disable).toHaveBeenCalledOnce();
    expect(res.headers.get("location")).toBe("https://www.example.org/");
  });
});
