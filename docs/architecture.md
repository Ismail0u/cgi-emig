# Architecture

```
Visitor (mobile, slow network)
   | HTTPS
 [Caddy] -- www.<domain> --> [Next.js]  static pages, safety-net TTL 300 s
    |                           | server-side fetch over the private network (cache tags)
    | cms.<domain>              v
    +-- /admin, /media --> [Django + Wagtail] --> [PostgreSQL]
                              read-only API v2 (/api/v2/*) -- NOT published on the Internet
```

- **Source of truth:** Wagtail. Public fields are declared explicitly (`api_fields`,
  allow-list in `config/api.py`); nothing is exposed by default.
- **Consent by design:** people (`TeamMember`), partners (`Partner`) and student teams are exposed
  only once consent is recorded. Documents are exposed only once validated by the Bureau.
- **Document downloads:** Caddy blocks direct `/media/documents/*` URLs. Validated documents are
  served through Wagtail `/documents/` routes from the public collection; pending documents stay
  in a private collection.
- **Events** carry a status (proposed / confirmed / done / ...) so a planned activity is never
  shown as done; the host organisation is public only when confirmed or done.
- **Contact form (phase 3):** the API stays read-only; the form will use a single internal write
  endpoint called server-side by Next.js with a shared secret and rate limiting.
- **Not in phase 1:** revalidation webhook, preview, design system, pages, contact endpoint.

## Production media and cache

- Local/Docker storage remains `DJANGO_MEDIA_ROOT` and the `media` volume.
- Production can switch the default Django storage to an S3-compatible backend using
  `AWS_S3_ENABLED=true`.
- Cloudflare R2 is the preferred object store because it provides persistent media independent
  from Render instances.
- Contact rate limits use a shared Redis cache when `REDIS_URL` is set; local development uses
  Django's in-memory cache.

## Content model

HomePage, AboutPage, BureauPage, CommissionIndexPage/CommissionPage, InitiativePage (CI-CGI,
LERM AZIMUT-CGI; direct children of the home page), NewsIndexPage/NewsPage,
EventIndexPage/EventPage, ProjectIndexPage/ProjectPage, PartnersPage, ResourcesPage, ContactPage,
LegalPage. Snippets: TeamMember, Partner, ContactMessage; settings: SiteSettings.
Deviations from the master prompt (to confirm): no `Menu` snippet (the page tree and
`show_in_menus` do the job); initiatives sit directly under the home page, so "Initiatives" is a
navigation group, not a page.

## Roles (`python manage.py setup_roles`)

| Group | Rights |
|---|---|
| Administrateur | everything, including users and site settings |
| Éditeur | publish/unpublish, approve workflow tasks, partners and team snippets |
| Contributeur | create and edit drafts, submit for approval; cannot publish |

Pages follow the "Validation du Club" workflow (approval by an Éditeur).
