# CGI EMIG infrastructure and content audit

**Date:** 9 December 2026

## Infrastructure

### Caddy

Before correction, Caddy restarted continuously. Caddy logs reported:

`adapting config using caddyfile: ambiguous site definition: localhost`

Cause: both Compose environments resolved `FRONTEND_DOMAIN` and `CMS_DOMAIN` to `localhost`.
Caddy saw two site blocks for the same hostname.

Port 80 was also occupied by host Apache. Caddy now runs through [docker-compose.override.yml](../docker-compose.override.yml)
with configurable host ports and distinct local hostnames:

- `localhost`: public frontend.
- `cms.localhost`: Wagtail administration.

For local development, `.env` sets Caddy to host ports `8080` and `8443`, preserving Apache on port 80.
Production defaults remain `80` and `443`; they can be overridden with `CADDY_HTTP_PORT` and
`CADDY_HTTPS_PORT`.

The backend image was rebuilt and exposes `default_og_image` in the live site-settings endpoint.
The Caddy container remains stable, and `caddy validate --config /etc/caddy/Caddyfile` passes.

Verified routes:

- CMS admin: HTTP 302 to login.
- Public `/api/v2/*`: HTTP 404.
- `/internal/*`: HTTP 404.
- `/media/documents/*`: HTTP 404.
- `/documents/1/test.pdf`: HTTP 404 for a nonexistent document.
- Public 404: HTTP 404 with noindex metadata.
- Public live club route: HTTP 200.

The public home route remains 404 because the HomePage is still deliberately unpublished in Wagtail.
The live frontend image is older than the current source and has not been rebuilt with the 302 fix.
Frontend dependency restoration was blocked by npm/Docker instability:
`Exit handler never called`, followed by registry DNS `EAI_AGAIN`.

### Containers

At the end of the infrastructure audit:

- Caddy: running and stable.
- Backend: running.
- Frontend: running.
- Scheduler: running.
- PostgreSQL: healthy.
- No volume or database was deleted or reset.

## Documents and data

The nested archive and WhatsApp archive were extracted into session storage for analysis.

Inventory:

- 18 PDFs.
- 30 DOCX files.
- 8 XLSX files.
- 8 JPEG photographs.
- 1 PNG logo.
- 1 ODT file.
- 1 change journal.

Confirmed institutional sources include:

- The 2026-2027 action plan.
- The mandate progress report dated 17 November 2026.
- The CI-CGI and LERM AZIMUT-CGI project documents.
- GABERA Foundation's received response proposing 2 December 2026.

No confirmed activity or partnership was invented.
Names and initiative names were preserved in source form.

Current live CMS state:

- 2 live initiative pages.
- 1 live club page.
- 2 draft events.
- 0 news pages.
- 0 project pages.
- 0 partners.
- Home page remains draft.
- 15 CMS page records total.

No real data was imported or published during this audit.
The following require human validation before publication:

- Home page publication.
- Any partner or partner logo.
- GABERA activity publication.
- Any identifiable person in supplied photographs.
- Any project marked as selected or completed.

## Experience and browser checks

A real browser checked the frontend directly.
The live club route showed a CMS unavailable state because the running frontend and backend images
did not match the source checkout. After rebuilding the backend, `default_og_image` appeared correctly
in the live site-settings API.

The frontend rebuild could not be completed, so current visual, responsive, and M2/M3 browser
verification remains blocked.

## Quality

Executed:

- Docker Compose resolution.
- Caddy log inspection.
- Caddy configuration validation.
- Caddy live HTTP/HTTPS route probes.
- Live PostgreSQL and container status checks.
- Recursive data inventory.
- PDF and DOCX text extraction.
- WhatsApp image contact sheet.
- Live Wagtail page and model inventory.
- Repository file-length check.

Not verified:

- Complete frontend rebuild.
- Frontend lint/typecheck/Vitest.
- Browser screenshot validation at three widths.
- Real TLS certificates with production domains.
- Real SMTP delivery.
- Bureau publication approval.
- Photograph consent.

## 10 December 2026 — public V1 validation

Published after live verification:

- The homepage.
- The Le Club, CI-CGI and LERM AZIMUT-CGI pages.
- The Actualités, Événements, Projets, Partenaires, Ressources and Contact index pages.

These Community indexes show explicit empty states where no Bureau-validated content exists.
The following remain drafts: two tentative events, Bureau and commission pages, legal content,
and all identifiable media pending consent.

Executed:

- Backend: 53 tests passed and 1 skipped.
- Frontend: 114 tests passed.
- Frontend lint and strict TypeScript check passed.
- Django migration check passed; migrations `0004` and `0005` were applied without data deletion.
- Public routes and sitemap entries returned 200 for the homepage and all published Community indexes.
- Mobile browser check at 390 px found no horizontal overflow and no console error.
- PostgreSQL remained healthy and all Docker volumes were preserved.

## M4 readiness

**Partially ready.**

Infrastructure is improved and Caddy is stable on local alternate ports.
Backend tests are green, and the Wagtail 302 handling is implemented with a unit test.
M4 should wait until npm dependencies can be restored and the frontend image is rebuilt and browser-verified.
