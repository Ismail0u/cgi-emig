# Contributing

Code, commits, issues and technical docs are in **English**. The user interface is in **French**.

## Workflow
1. Every change starts from an issue (or a clearly defined task). Conscious technical debt goes
   into an issue labelled `tech-debt`.
2. Branch from `main` (`feat/…`, `fix/…`, `docs/…`). **No direct push to `main`**; open a Pull
   Request. Merge only when CI is green.
3. [Conventional Commits](https://www.conventionalcommits.org/): `feat(events): add status field`.

## Local setup
```bash
# backend
cd backend && python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements-dev.txt
export DJANGO_DEBUG=true
python manage.py migrate && python manage.py bootstrap_site && python manage.py seed_content
python manage.py createsuperuser
python manage.py runserver            # admin: http://localhost:8000/admin/

# frontend (second terminal)
cd frontend && npm ci
CMS_API_URL=http://localhost:8000/api/v2 npm run dev   # site: http://localhost:3000
```

## Checks (same as CI)
```bash
cd backend  && ruff check . && ruff format --check . && pytest
cd frontend && npm run lint && npm run typecheck && npm test && npm run build
```

## Rules that protect the club
- Never invent facts, dates, partners or achievements; do not mark planned activities as done.
- Never commit personal data, secrets or `.env`.
- A change to a public API field updates the model `api_fields`, the Zod schema **and** the
  contract fixtures: `WRITE_API_FIXTURES=1 pytest tests/test_contract_fixtures.py`.
- Record architectural decisions in `docs/adr/`.

## Code size and structure

- **200 lines maximum per source file** (Python, TypeScript, CSS, YAML, shell). Generated files
  (migrations, lockfile, API fixtures) are the only exceptions, listed in
  `scripts/check_file_length.py`. CI runs `python3 scripts/check_file_length.py` and fails above
  the limit.
- One responsibility per module, organised by feature. If a file nears 150 lines, ask whether it
  does two things.
- Public import paths stay stable when splitting (`apps.pages.models`, `@/lib/schemas`): re-export
  from the package `__init__.py` / `index.ts`.

