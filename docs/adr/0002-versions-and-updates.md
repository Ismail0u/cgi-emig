# ADR 0002: Version policy: Wagtail 7.4 LTS, Django 5.2 LTS, pinned dependencies

**Status:** Accepted (2026-11-18)

## Context
The code is handed over every year; unattended upgrades are the main long-term risk.

## Decision
Wagtail 7.4.x (LTS, supported until about November 2027 according to endoflife.date) on Django 5.2 LTS and Python 3.12. Exact pins in `requirements.txt` and `package-lock.json`, Dependabot weekly, CI runs `pip-audit` and `npm audit`. Frontend: Next.js 16.4 (exact pin).

## Alternatives
- Wagtail 8.0 (released 2026-08-25): newer, not LTS.
- Unpinned ranges: unreproducible builds.

## Consequences
Plan the move to the next LTS before November 2027 (before the second handover). To verify: Django 5.2 end-of-support date.
