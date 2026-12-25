# ADR 0008: production hosting and persistent media

## Decision

Retain the current Django/Wagtail/PostgreSQL architecture.

- Vercel hosts Next.js.
- Render hosts Django/Wagtail.
- Neon hosts PostgreSQL.
- Cloudflare R2 provides persistent S3-compatible Wagtail media.
- A managed Redis service provides a shared contact rate-limit cache.

## Why

The architecture is compatible with server-side Next.js API calls and Wagtail, while avoiding an
ephemeral Render filesystem for uploaded files.

Neon provides managed PostgreSQL and backup controls. Render is suitable for the Python service,
Wagtail admin and scheduled publishing. Vercel is suitable for Next.js and edge-adjacent delivery.
Cloudflare R2 avoids provider coupling to Django and supports S3-compatible credentials.

Supabase PostgreSQL remains a valid alternative, especially if its broader platform is useful, but
it adds no required feature for the current application. Firebase is not selected because it would
replace the relational workflow rather than complement Django/Wagtail.

## Consequences

The backend requires S3 credentials and an R2/S3 bucket in production. Object storage is optional
locally and disabled by default. Redis is optional but recommended for distributed rate limits.
