# Runbook (skeleton, completed in phase 4)

## First deployment
1. Copy `.env.example` to `.env`; fill secrets (long random `DJANGO_SECRET_KEY`, DB password,
   domains). `DJANGO_ALLOWED_HOSTS` must include `backend`.
2. `docker compose up -d --build`
3. Create the structure and roles (idempotent), then the draft texts taken from the club documents
   (never overwrites what editors wrote; every page stays a draft until the Bureau validates it):
   `docker compose exec backend python manage.py bootstrap_site`
   `docker compose exec backend python manage.py seed_content`
4. Create the first administrator: `docker compose exec backend python manage.py createsuperuser`
5. Assign editors to the groups `Éditeur` / `Contributeur` in the admin (by function, not by name).

## Secrets and variables
`REVALIDATE_SECRET` must be identical for the backend and the frontend (compose reads it from `.env`).
`CONTACT_INTERNAL_SECRET` must be identical for the backend and the Next.js route (compose reads
it from `.env`) and must never be exposed to browser code.
`CMS_ORIGIN` (frontend) must be the admin origin, otherwise the preview cannot be framed.
The `scheduler` service runs `publish_scheduled` every minute (scheduled publication).

## Publishing checklist (before the public launch)
Publish the structural pages one by one after the Bureau validates each text; the navigation only
shows live pages, so an unpublished section never appears. Add people and partners in the admin
**with consent**. Real photographs and the vector logo are still to be supplied.

## Private document check

After deploying Caddy, create one validated and one pending document. Verify that the pending
document's `/media/documents/*` URL returns `404`, its `/documents/<id>/<filename>/` route cannot
be downloaded anonymously, and the validated document can be downloaded through `/documents/`.

## Handover to the next Bureau (each year)
Reassign group membership, rotate `DJANGO_SECRET_KEY` and the DB password, update
`SiteSettings.current_exercice`, record the new `TeamMember` entries (with consent).

## Backups and restore
To write and **test** in phase 4: daily encrypted `pg_dump` plus the `media` volume, copied off the
server, rotated; restore tested before go-live and every quarter. Not implemented yet.

## Incidents
To document in phase 4.
