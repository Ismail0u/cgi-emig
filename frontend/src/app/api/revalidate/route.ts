import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { verifySignature } from "@/lib/signature";
import { TAG_PATTERN } from "@/lib/tags";

export const dynamic = "force-dynamic";

const REPLAY_WINDOW_SECONDS = 300;
const bodySchema = z.object({
  tags: z.array(z.string().regex(TAG_PATTERN)).min(1).max(50),
  ts: z.number().int(),
});

/** Called by Wagtail after publish/unpublish. HMAC-signed, replay-limited, tag-allow-listed. */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET ?? "";
  if (!secret) return NextResponse.json({ error: "disabled" }, { status: 503 });

  const raw = await request.text();
  if (!verifySignature(raw, request.headers.get("x-cgi-signature"), secret)) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }
  const body = bodySchema.safeParse(json);
  if (!body.success) return NextResponse.json({ error: "invalid body" }, { status: 400 });
  if (Math.abs(Date.now() / 1000 - body.data.ts) > REPLAY_WINDOW_SECONDS) {
    return NextResponse.json({ error: "stale request" }, { status: 400 });
  }
  // expire: 0 = next request waits for fresh content (editors must see their publication).
  for (const tag of new Set(body.data.tags)) revalidateTag(tag, { expire: 0 });
  return NextResponse.json({ revalidated: body.data.tags.length });
}
