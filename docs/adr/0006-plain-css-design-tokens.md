# ADR 0006: Plain CSS with design tokens, one self-hosted font, no UI library

**Status:** Accepted (phase 2)

## Context
Slow mobile networks, low-power devices, student maintainers, a 150 KB client JavaScript budget.

## Decision
Global CSS organised as tokens, base, and one file per component group under `styles/components/` (each under 200 lines, imported in a fixed order in `layout.tsx` because the cascade depends on it) with custom properties; one variable
font (Archivo, SIL OFL) served from our own domain; navigation built with `<details>` so it needs no
JavaScript; server components only (a single small client component for the error boundary).

## Alternatives
- Tailwind CSS: familiar, but adds a build plugin and utility-class markup that students would have
  to learn to read; our component count is small.
- CSS Modules per component: more files for a small surface; revisit if components multiply. Decision (phase 3 refactor R-04): stay with global CSS split by component group.
- A component library (e.g. shadcn/ui): heavier, and the visual identity must not look generic.

## Consequences
Class names are global (prefix-free but few); conflicts are avoided by reviewing `styles/components/*.css`.
Home JavaScript measured at 139.5 KB gzip, CSS 3.4 KB gzip.
