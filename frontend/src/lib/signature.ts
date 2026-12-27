import { createHmac, timingSafeEqual } from "node:crypto";

/** Verify `sha256=<hex>` over the raw body, in constant time. */
export function verifySignature(body: string, header: string | null, secret: string): boolean {
  if (!header || !secret) return false;
  const expected = Buffer.from(
    "sha256=" + createHmac("sha256", secret).update(body).digest("hex"),
  );
  const received = Buffer.from(header);
  return expected.length === received.length && timingSafeEqual(expected, received);
}
