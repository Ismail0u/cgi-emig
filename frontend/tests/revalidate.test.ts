import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

const revalidateTag = vi.fn();
vi.mock("next/cache", () => ({ revalidateTag }));

const { POST } = await import("@/app/api/revalidate/route");

const SECRET = "test-secret";
const sign = (body: string, secret = SECRET) =>
  "sha256=" + createHmac("sha256", secret).update(body).digest("hex");
const call = (payload: unknown, opts: { secret?: string; header?: string | null } = {}) => {
  const body = typeof payload === "string" ? payload : JSON.stringify(payload);
  const headers = new Headers();
  const header = opts.header === undefined ? sign(body, opts.secret) : opts.header;
  if (header) headers.set("x-cgi-signature", header);
  return POST(new Request("http://front/api/revalidate", { method: "POST", body, headers }));
};
const now = () => Math.floor(Date.now() / 1000);

beforeEach(() => {
  revalidateTag.mockReset();
  process.env.REVALIDATE_SECRET = SECRET;
});

describe("POST /api/revalidate", () => {
  it("expires the tags immediately when the signature is valid", async () => {
    const res = await call({ tags: ["path:le-club", "nav", "nav"], ts: now() });
    expect(res.status).toBe(200);
    expect(revalidateTag).toHaveBeenCalledTimes(2);
    expect(revalidateTag).toHaveBeenCalledWith("path:le-club", { expire: 0 });
  });

  it("is disabled without a secret", async () => {
    delete process.env.REVALIDATE_SECRET;
    expect((await call({ tags: ["nav"], ts: now() })).status).toBe(503);
  });

  it("rejects bad or missing signatures", async () => {
    expect((await call({ tags: ["nav"], ts: now() }, { secret: "other" })).status).toBe(401);
    expect((await call({ tags: ["nav"], ts: now() }, { header: null })).status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("rejects replays older than five minutes", async () => {
    expect((await call({ tags: ["nav"], ts: now() - 301 })).status).toBe(400);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("rejects malformed bodies and unexpected tags", async () => {
    expect((await call("not json")).status).toBe(400);
    expect((await call({ tags: [], ts: now() })).status).toBe(400);
    expect((await call({ tags: ["bad tag!"], ts: now() })).status).toBe(400);
    expect((await call({ tags: Array(51).fill("nav"), ts: now() })).status).toBe(400);
    expect(revalidateTag).not.toHaveBeenCalled();
  });
});
