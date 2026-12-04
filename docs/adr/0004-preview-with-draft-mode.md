# ADR 0004: Draft preview with Next.js Draft Mode and a signed token

**Status:** Accepted and implemented (phase 2)

## Context
Drafts must never be public, and editors need to see their work, including unsaved edits, before
publishing.

## Decision
Spike result: `wagtail-headless-preview` 0.9.0 declares support for Wagtail >= 7.0 and Django 5.2 and
works on Wagtail 7.4.3 (our preview tests pass). We **adopt it** for what it does well (store the
unsaved draft in `PagePreview`, issue a signed token, send the editor to the frontend) and add:
- a token **maximum age of 10 minutes** (the package alone does not expire tokens),
- our own read endpoint `GET /api/v2/page-preview/` that serves the draft with the same serializer
  as the public API (private network only; Caddy blocks `/api/*`),
- on the frontend, `/api/preview` validates the token against the backend, enables Draft Mode and
  redirects to `/preview`, which renders any page type with the same views; `/api/preview/exit`
  leaves the mode. Redirects use the **public origin** (`SITE_URL`), never the request host.
- `/preview` is `noindex`, uncached, and framable only by the CMS origin (`frame-ancestors`).

## Alternatives
- A custom token and draft store: more code to maintain than the package.
- A separate preview application: duplicated rendering code.

## Consequences
The package adds one table (`PagePreview`) cleaned by Wagtail's garbage collection. Verified end to
end locally: draft visible with the cookie, public page unchanged, 404 without the cookie or after exit.
