import { draftMode } from "next/headers";
import { NextResponse } from "next/server";
import { ApiError, getPreviewPage } from "@/lib/api";
import { siteUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

const CONTENT_TYPE = /^[a-z_]+\.[a-z]+$/;

/** Entry point of Wagtail's preview: validate the signed token, enable Draft Mode, show /preview. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const contentType = url.searchParams.get("content_type") ?? "";
  const token = url.searchParams.get("token") ?? "";
  if (!CONTENT_TYPE.test(contentType) || token.length < 10 || token.length > 300) {
    return NextResponse.json({ error: "invalid preview request" }, { status: 400 });
  }
  try {
    await getPreviewPage(contentType, token);
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json({ error: "invalid or expired preview" }, { status: 401 });
    }
    throw error;
  }
  (await draftMode()).enable();
  // Public origin, not request.url: behind the proxy the request host is internal (e.g. 0.0.0.0).
  const target = new URL("/preview", siteUrl());
  target.searchParams.set("content_type", contentType);
  target.searchParams.set("token", token);
  return NextResponse.redirect(target, { headers: { "Cache-Control": "no-store" } });
}
