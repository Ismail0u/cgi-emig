# Design system (phase 2)

Direction: **institutional x industrial x editorial x contemporary**. Precision of a technical
drawing (thin rules, a faint drafting grid in the hero, numbered sections), warmth of printed
paper (off-white ground), no decoration without a function. Source of truth: `frontend/src/styles/`.

## Tokens (`tokens.css`)

| Group | Tokens |
|---|---|
| Colour | `paper #f6f3ec`, `paper-2 #ece8de`, `line #cbc5b6`, `ink #161b22`, `ink-2 #444c59`, `blue #08529c`, `blue-deep #063b70`, `orange #e64a21`, `burgundy #731029` |
| Typography | one family, **Archivo** (variable, self-hosted, OFL, ~35 KB, Latin subset); scale `sm / base / md / lg / xl / display` with `clamp()`; measure 68 ch |
| Spacing | `s-1` (4 px) to `s-9` (112 px) |
| Layout | container 1200 px, fluid gutter `clamp(1rem, 4vw, 2.5rem)`, header 72 px |
| Breakpoints | 40 / 48 / 64 / 80 rem (documented in `tokens.css`, repeated in media queries) |
| Borders | 1 px rules, 3 px strong rules, radius 2 px, no shadows |
| Motion | 120 ms, only colour/background; fully disabled under `prefers-reduced-motion` |

The three brand colours were measured on the logo (a 312 px raster): replace them if the vector
original differs.

**Colour rules, enforced by `tests/tokens.test.ts`:** ink, ink-2 and blue pass 4.5:1 on paper;
white passes 4.5:1 on blue, blue-deep, burgundy and ink. **Orange never carries small text** (about
3.8:1 on paper): it is used for rules, markers, numerals and focus rings only.

## Components (`styles/components/*.css`, one file per group, class names, no UI library)

Header (CSS-only mobile menu with `<details>`, zero JavaScript), footer, page header with eyebrow,
numbered section head, hero, initiative panels, event/news rows (date block + status tag), cards,
person card (monogram when there is no photo), commission cards, prose, callout, numbered steps,
pillars, downloads list, empty state, breadcrumbs, preview banner, buttons (primary, ghost, light).

## Rules for contributors
1. A component needs a reason to exist; prefer a variation of an existing one.
2. Every list or section handles its **empty state** honestly (what is missing and why).
3. Status is conveyed by **text**, never by colour alone.
4. Heading levels never skip (tested for every page type).
5. No client component unless interactivity truly requires it (currently only `error.tsx`).
6. Images: use `<Img>` (explicit size, WebP `srcset`, lazy); alt text is mandatory in the CMS.

## Verified (local, headless Chromium + axe-core, production build)
- 10 pages x 4 widths (360, 390, 768, 1440 px): no horizontal overflow.
- axe-core (WCAG 2.0 to 2.2 A/AA + best practices): one finding (heading order on the commission
  index), fixed and now covered by an automated test.
- Home page JavaScript: 139.5 KB gzip for modern browsers (budget 150 KB), CSS 3.4 KB gzip.
- Not yet verified: Lighthouse scores, real devices, slow-network throttling (phase 3).
