# ADR 0001: Headless architecture: Next.js + Wagtail in a monorepo

**Status:** Accepted (2026-11-18, phase 1 launched by the project owner)

## Context
A ~15-page institutional site, maintained by students with a one-year mandate, read mostly on slow mobile connections. Editors must work in a CMS without programming.

## Decision
Wagtail (Django + PostgreSQL) is the source of truth, editorial UI and media store. Next.js (App Router, strict TypeScript) is a presentation layer that never contains business rules. One repository (`backend/`, `frontend/`, `docs/`, `infra/`).

## Alternatives
- **Wagtail monolith with server-rendered templates** (simple option): one runtime, one deployment, native preview, no JavaScript required. Rejected by the owner in favour of the React stack; remains the fallback.
- **Static export + external CMS**: loses on-demand revalidation and Wagtail's editorial features.

## Consequences
Two runtimes to operate and a cache/preview layer to build (phases 2-3). **Fallback criterion:** if the maintainer and deputy cannot both operate the two stacks by phase 2, migrate to the monolith; content models and API fields are reusable as-is.
