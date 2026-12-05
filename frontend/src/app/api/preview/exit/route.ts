import { draftMode } from "next/headers";
import { NextResponse } from "next/server";
import { siteUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  (await draftMode()).disable();
  return NextResponse.redirect(new URL("/", siteUrl()), { headers: { "Cache-Control": "no-store" } });
}
