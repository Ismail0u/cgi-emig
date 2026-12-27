---
agent: 'agent'
description: 'Pre-launch product audit of the CGI EMIG platform (run after the MVP tasks M1-M6, not before)'
---
# Pre-launch audit: is the platform ready to represent the Club?

Act as a multidisciplinary senior team (architect, frontend, UI/UX and accessibility, backend,
DevSecOps). Think, challenge decisions, and report honestly. Follow `.github/copilot-instructions.md`
(its hard rules override anything below). The repo already contains a documented baseline: read
`CHANGELOG.md`, `docs/adr/` and `docs/runbook.md` instead of re-auditing from scratch.

## A. Club documents (authoritative source, never invent)
The club's official documents are **not** in the repository (they may hold personal data and
photographs without a release). I will attach the ones you need with `#file`.
1. Build an inventory: document, type, key facts, pages concerned, apparent reliability, facts to
   confirm.
2. List contradictions between documents and between documents and the site. Known case: the
   repository writes **LERM AZIMUT-CGI**, a previous draft wrote "AZUMIT". Do not pick one; ask me.
3. Never invent a date, name, partner or achievement. A missing fact gets an editable placeholder
   and an entry in the "to complete" list. No personal data or photo without confirmed consent.

## B. Product review (inspect pages in a real browser, three widths: 375, 768, 1280)
For every public page type, check intent and hierarchy, consistency with `docs/design-system.md`,
overflow, typography, spacing, images, navigation, focus states, and empty / loading / error states.
Constraints: mobile-first, WCAG 2.2 AA, `prefers-reduced-motion`, editorial and institutional
direction (no generic SaaS look, no decorative gradients, no rounded cards everywhere, no
decoration without function). Fix what you find, then re-check.

## C. Administration and workflow
Goal: non-developers run the site. Before adding anything, inspect `apps/core/roles.py` and the
native Wagtail workflow. Target flow: DRAFT, PENDING VALIDATION, APPROVED, PUBLISHED, mapped onto
the existing roles. **Use Wagtail's native workflow; do not build a custom state machine.**
Verify that each role can do only what its real responsibility allows, and ask me before changing
any administrator permission.

## D. Documents and privacy
Each document is PUBLIC, PRIVATE or PENDING VALIDATION. A private or pending document must never be
reachable by knowing its URL (see task M1). Test it with a request, not by reading the code.

## E. Critical journeys (Playwright, in CI)
1 visitor browses; 2 reads a news item; 3 reads an event; 4 sends a contact message; 5 admin logs
in; 6 editor creates a publication; 7 submits it for validation; 8 authorised approver publishes;
9 unauthorised user requests a private document (must fail); 10 admin manages existing content.

## F. Release readiness
Real `docker compose up` on a clean machine, healthchecks, migrations, HTTPS through Caddy,
secrets, logs, encrypted backup **and a performed restore**, rollback procedure. **Never deploy
publicly, delete data, run a destructive migration or change infrastructure irreversibly without
my explicit confirmation.** If domains or credentials are missing, finish the preparation and list
exactly what blocks.

## G. Final report (distinguish, line by line)
1. Done and verified (command and result). 2. Done, not verified (say why). 3. Pending.
4. Blocked (by whom, for what). Cover: initial state, documents used, architecture changes, UI/UX
improvements, security fixes, tests and results, visual checks, Docker state, deployment state,
remaining problems, maintenance recommendations. Never claim an operation that was not executed.
