import { NextResponse } from "next/server";
import { cmsApiUrl } from "@/lib/env";
import { contactFormSchema } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const form = await request.formData();
  const parsed = contactFormSchema.safeParse({
    name: form.get("name")?.toString() ?? "",
    email: form.get("email")?.toString() ?? "",
    category: form.get("category")?.toString() ?? "",
    message: form.get("message")?.toString() ?? "",
    website: form.get("website")?.toString() ?? "",
  });
  if (!parsed.success) {
    return NextResponse.redirect(new URL("/contact?status=invalid", request.url), 303);
  }

  const secret = process.env.CONTACT_INTERNAL_SECRET ?? "";
  if (!secret) {
    return NextResponse.redirect(new URL("/contact?status=error", request.url), 303);
  }
  const backend = cmsApiUrl().replace(/\/api\/v2\/?$/, "");
  try {
    const response = await fetch(`${backend}/internal/contact/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Contact-Secret": secret,
      },
      body: JSON.stringify(parsed.data),
      cache: "no-store",
    });
    if (response.status === 201) {
      return NextResponse.redirect(new URL("/contact?status=success", request.url), 303);
    }
    const body = await response.json().catch(() => ({ error: "error" }));
    const status =
      body.error === "spam" ? "spam"
      : body.error === "rate_limited" ? "rate"
      : body.error === "invalid" ? "invalid"
      : "error";
    return NextResponse.redirect(new URL(`/contact?status=${status}`, request.url), 303);
  } catch {
    return NextResponse.redirect(new URL("/contact?status=error", request.url), 303);
  }
}
