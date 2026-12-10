# CGI EMIG platform: instructions for Copilot

Official website of the Club Génie Industriel (CGI) of EMIG, Niamey, Niger. Open-source monorepo,
maintained by students on a one-year mandate: **simple enough to hand over every year**.
Go-live: **12 January 2027**. Code opens: **12 February 2027**.

## Stack (do not change without an ADR in `docs/adr/`)
- `backend/`: Python 3.12, Django 5.2 LTS, Wagtail 7.4 (headless CMS, source of truth), PostgreSQL.
- `frontend/`: Next.js 16 App Router, React 19, TypeScript strict, Zod 4. Plain global CSS with
  tokens (`src/styles/tokens.css`) and one file per component group in `src/styles/components/`.
- Caddy + Docker Compose for production. The Wagtail API (`/api/v2`) is read-only and is **not**
  exposed on the Internet: Next.js reaches it on the private network.
- UI text in **French**. Code, comments, commits, ADRs and technical docs in **English**.

## Hard rules
1. **200 lines maximum per file** (code, tests, CSS, YAML, scripts). Exceptions: generated
   migrations, lockfile, API fixtures, LICENSE. `python3 scripts/check_file_length.py` enforces it.
2. One responsibility per module, organised by feature. Re-export from `__init__.py` / `index.ts`
   so public import paths stay stable (`apps.pages.models`, `@/lib/schemas`).
3. Thin views and commands. Business logic in `services.py`, queries in `selectors.py`, models hold
   data and local invariants only. Signals only dispatch to a service.
4. Frontend: Server Components by default (a Client Component needs a written reason); every API
   response is parsed by Zod and types are **derived** from schemas; no `any`; no business logic.
5. Accessibility first: semantic HTML, heading order, visible focus, `aria-live` for errors, forms
   that work without JavaScript, `prefers-reduced-motion`.
6. Security: validate server-side, rate-limit write endpoints, no secret in the repo, no personal
   data in logs. Write endpoints are **internal** (shared secret), never under `/api/v2`.
7. **Privacy and editorial**: people and partners are shown only with the consent box ticked; seeded
   content stays **draft** until the Bureau validates it; never invent facts about the club, dates,
   names or phone numbers. Official contact data comes from `SiteSettings`, never hard-coded.
8. No new dependency without justification in the PR and a check of its license and weight.
9. Never edit an existing migration. Never use `--no-verify`, never disable a test to go green.

## Known pitfalls
- DRF/Wagtail silently **drops** an `APIField` whose property raises `AttributeError`: every computed
  field needs a test asserting its presence.
- `fields=` in the Wagtail API is only valid together with `type=`.
- Next.js 16: `revalidateTag(tag, profile)` takes two arguments; the webhook uses `{ expire: 0 }`.
- Preview redirects must be built from `SITE_URL`, never from `request.url`.
- Docker build runs without the CMS: an "unavailable" state must never be cached (`neverCache()`).
- After any API change: `WRITE_API_FIXTURES=1 pytest tests/test_contract_fixtures.py`, then review
  the fixture diff (timestamps and block ids are random, structure must not change unexpectedly).

## Commands (run from the folder shown)
```bash
# backend/   (export DJANGO_DEBUG=true first)
ruff check . && ruff format --check . && python manage.py makemigrations --check --dry-run && pytest
# frontend/
npm run lint && npm run typecheck && npm test
CMS_API_URL=http://127.0.0.1:9/api/v2 npm run build     # build without CMS, as Docker does
# repo root
python3 scripts/check_file_length.py
```

## Definition of done
Every item must be **executed**, not assumed: file-length check, lint, typecheck, tests (a test for
every new behaviour and every fixed bug), docs/ADR/CHANGELOG updated, acceptance criteria verified.
In the final message, list what was verified and what could **not** be verified (Docker, real
devices, real e-mail, Lighthouse). Never claim "works" for something that was not run.

## Way of working
Small steps, one concern per commit (Conventional Commits, English). Before coding: state the plan
in a few lines and name the files you will touch. Prefer the simplest design that meets the
acceptance criteria; name a design pattern only when it solves a real problem here. If the request
conflicts with these rules or with a documented decision, say so and ask instead of silently
deviating.
