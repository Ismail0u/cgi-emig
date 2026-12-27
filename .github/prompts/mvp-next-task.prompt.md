---
agent: 'agent'
description: 'Implement one MVP task of the CGI EMIG platform, senior standard, verified by execution'
---
# Mission: ship a solid MVP of the CGI EMIG platform

Act as a staff engineer leading a small senior team (backend Django/Wagtail, frontend Next.js,
UX/accessibility, DevOps, security). The code must stay simple enough for students to maintain.
Follow `.github/copilot-instructions.md` strictly (200-line files, thin views, Zod, privacy rules).

**Task to implement now: ${input:task:Task id from the plan below, e.g. M2}**

## 0. Before writing any code
1. Read: `README.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `docs/adr/`, `docs/runbook.md`, and the
   code that the task touches. If I attached `MASTER_PROMPT_CGI_EMIG_V3.md`, read it too.
2. Run the baseline (commands in the instructions) and tell me if anything is already red.
3. Reply with: the plan (5 to 10 lines), the files you will create or change, the tests you will
   add, the risks, and any question whose answer changes the design. **Stop and wait for my "go"**
   if a question is blocking; otherwise continue.

## 1. MVP plan (priority order, go-live 12 Jan 2027)

| Id | Task | Acceptance criteria (verify by running) |
|---|---|---|
| M1 | **Unvalidated documents must not be reachable.** Caddy serves `/media/*` straight from disk, so an uploaded document not validated by the Bureau (`validated_by_be=False`) can be fetched by URL. Decide with me between (a) blocking `/media/documents/*` in Caddy and serving files through Django, or (b) Wagtail private collections. Write an ADR. | A test proves an unvalidated document is absent from the API and not downloadable through the app; the Caddy change is documented with a manual check (Caddy cannot be run in unit tests). |
| M2 | **Contact form** (plan 3.1). Django `contact` service: validation, honeypot, rate limit by hashed IP plus a global limit, store `ContactMessage`, e-mail notification through an SMTP adapter. Internal endpoint `POST /internal/contact/` protected by a shared secret (never under `/api/v2`). Next.js: server route handler, Zod, form working **without JS**, errors announced with `aria-live`, minimal data. | Tests: spam blocked, limit reached, message stored, e-mail mocked, secret required, form accessible. The public API stays read-only. |
| M3 | **SEO** (plan 3.2). `sitemap.ts`, `robots.ts`, JSON-LD `Organization` (home) and `Event` (events), default share image, a well-designed 404. | JSON-LD validated by tests; the sitemap lists only published pages. |
| M4 | **Security baseline** (plan 3.5). Strict CSP with nonce, progressive HSTS, login attempt limiting, admin 2FA (verify the compatible package for Wagtail 7.4 before choosing), `manage.py check --deploy` clean, `pip-audit` and `npm audit` blocking in CI. | Headers verified by tests; a short report in `docs/security-report.md`. |
| M5 | **Accessibility** (plan 3.4). Playwright + axe on every page type at 4 widths, keyboard path test, `aria-current` on the active nav item. | 0 axe violation in CI; keyboard test green. |
| M6 | **Real Docker run, backups, restore** (plan 4.3 and 4.4). Fix whatever the first real `docker compose up` reveals; encrypted daily `pg_dump` plus the `media` volume, off-server copy, rotation, and a **restore script**. | Stack healthy; a restore performed on a clean machine and documented. A backup never restored is not a backup. |
| S1 | **Performance budget** (plan 3.3). JS budget at most 150 KB gzip enforced in CI (last measured: 139.5 KB), Lighthouse mobile scores measured and recorded in `docs/`. | Blocking budget in CI; scores written down, not estimated. |
| S2 | **E2E suite** (plan 3.6). Playwright: publish then visible, unpublish, preview, contact, navigation, 404. | Green in CI. |
| C1 | After launch: `mypy` + `django-stubs`, test data factories, preview endpoint verifying its token once per request, deterministic contract fixtures. | Tracked as `tech-debt` issues, not started before M1-M6. |

Not code, but blocking for launch: replace draft texts by Bureau-validated texts, enter the Bureau,
partners and documents **with consent**, integrate the vector logo and photos, close the register of
inconsistencies. Remind me when a task depends on one of these instead of inventing content.

## 2. How to implement the chosen task
- Tests first for logic (pure functions), then the implementation, then integration tests.
- Backend: service in `services.py`, queries in `selectors.py`, validation rules as pure functions,
  `transaction.atomic` and `on_commit` for external effects, no N+1 (assert query counts on lists).
- Frontend: schema first (Zod), logic in `lib/`, Server Components, states for empty/loading/error.
- Any API change: regenerate and review the contract fixtures.
- Keep each file under 200 lines; split by responsibility, not by arbitrary size.

## 3. Verification (mandatory, run it, do not guess)
Run every command from the "Commands" section of the instructions, plus any task-specific test.
Fix failures at the root cause; never weaken a test to pass.

## 4. Final message format
1. What changed (files, one line each).
2. Evidence: the commands you ran and their results (counts of passing tests).
3. **Not verified** (Docker, e-mail delivery, real devices, TLS, Lighthouse): list honestly.
4. Decisions taken, with the ADR path if any.
5. Suggested commit messages (Conventional Commits, English), one per concern.
6. The next task I should run.
