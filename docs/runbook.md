# Runbook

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

## Demonstration content

For local or preproduction presentation only:

```sh
docker compose exec backend python manage.py seed_demo_data --publish
```

Every demo event, project, news article and partner is marked `[DÉMO]`; demo pages are
`noindex`. Remove only the demo entries without touching real content:

```sh
docker compose exec backend python manage.py seed_demo_data --unseed
```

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
Use provider-managed PostgreSQL backups for Neon or Supabase. Copy an encrypted test export off
the provider and test restoration quarterly. Store Wagtail media in S3/R2, enable bucket versioning
and retention, and test a restore before go-live. Never use volume deletion or destructive Compose
commands as a backup or reset procedure.

## Incidents
Inspect backend, scheduler and frontend container logs first. Confirm PostgreSQL health and network
connectivity, then verify the public routes and Wagtail admin. If the incident involves uploads,
verify S3/R2 credentials and public/private media routes. Preserve evidence and database/media data
before any recovery action.
