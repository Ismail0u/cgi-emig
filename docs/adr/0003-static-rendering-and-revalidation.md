# ADR 0003: Static rendering, tag-based revalidation and a safety-net TTL

**Status:** Accepted; implemented and verified in phase 2

## Context
Few writes, many reads, slow networks, a small server.

## Decision
Server Components by default, statically rendered pages. Every API call carries cache tags (`page:<id>`, `index:<type>`, `settings`, `snippet:*`). Phase 2 adds a protected, HMAC-signed revalidation route called from Wagtail publish/unpublish signals. A short TTL (`revalidate = 300`) guarantees convergence if a webhook fails, so no queue is needed in V1.

## Alternatives
- Dynamic rendering on each request: higher CPU, slower pages.
- Retry queue / outbox table: robust but heavier to maintain; revisit if the TTL proves too slow.

## Consequences
Next.js 16.x is moving its caching model: re-check the exact tag-invalidation API in the official docs when phase 2 starts. An end-to-end test "publish -> visible" is mandatory.

## Addendum (phase 2, verified)
- Next.js 16.4.6: `revalidateTag(tag, profile)` requires a second argument. The `"max"` profile
  serves stale content to the next visitor, so the webhook uses `{ expire: 0 }`: the next request
  waits for fresh content and editors see their publication immediately.
- Webhook: HMAC-SHA256 over the raw body (`X-CGI-Signature`), 5-minute replay window, tags
  allow-listed (`^[A-Za-z0-9:_./-]{1,200}$`, max 50). The public route is blocked in Caddy; the
  backend calls it on the private network.
- **Error states are never cached:** a failed CMS call calls `connection()`, which opts that render
  out of static generation, so Next.js keeps serving the last good page.
- **Docker builds run without the CMS**, so routes are rendered on demand with the *data* cache
  (tags + 5-minute TTL) rather than prerendered. Measured: publication and unpublication appear
  immediately; the first request after start is fresh. For fully static pages, build with the CMS
  reachable (decision for phase 3 if load requires it).
