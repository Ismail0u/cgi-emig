# Changelog

All notable changes are documented here. Format: [Keep a Changelog](https://keepachangelog.com/),
versioning: [SemVer](https://semver.org/).

## [Unreleased]

### Changed (compact responsive interface)
- Reduced vertical spacing across page headers, sections and footers.
- Kept the desktop three-photo hero collage and replaced the mobile card layout with a CSS
  fade slideshow of the same three photographs.
- Simplified the public Club page and added a circular CMS-managed team presentation.
- Added active/inactive team management and social-network fields to Wagtail settings.
- Expanded the footer with CGI/EMIG branding, contact information and optional social links.
- Updated Django to 5.2.20 and corrected the GitHub Actions Ruff and pip-audit configuration.

### Changed (editorial interface)
- Replaced the homepage hero with an overlapping three-photo collage on desktop and bottom
  overlay cards on mobile, using optimized WebP copies of the supplied CGI/EMIG photographs.
- Added reusable visual cards for news, events and projects, with consistent ratios and fallbacks.
- Added a CMS-driven, reduced-motion-aware partner logo marquee.
- Added cover-image fields for event pages and active/display-order fields for partner snippets.

### Added (demo content and deployment)
- Added `seed_demo_data` to load clearly marked, non-indexed presentation data for events,
  projects, news and generic partners. The command is idempotent and supports `--unseed`.
- Added optional S3/R2 media storage and shared Redis contact-rate-limit cache configuration.
- Added SMTP environment support for contact notifications.
- Added the real milestone roadmap and a complete deployment guide.
- Recorded Vercel, Render, Neon/alternative Supabase, Cloudflare R2 and Firebase evaluation in
  ADR 0008.

### Changed (homepage hero)
- Rebuilt the homepage hero as a responsive 45/55 editorial split with the requested club
  statement, factual CMS introduction and two clear calls to action.
- Added an original, explicitly labelled engineering-workshop illustration as the temporary
  visual; supplied identifiable people are not published without recorded consent.
- Wagtail now requires consent and alternative text before a homepage image can be saved.

### Added (phase 4)
- Published the verified homepage and public Community index pages without inventing
  news, events, projects, partners or resources.
- Added editorial project fields for the problem, objectives, technologies and results,
  plus featured news and HTTPS event registration links.
- Added additive Wagtail migrations `0004_project_editorial_fields` and
  `0005_community_editorial_fields`.

### Added (phase 3)
- Fixed Wagtail `find` redirects in the Next.js API client, used host DNS for image package
  installs, and made Caddy redirects honor the configured HTTPS host port.
- Refreshed the editorial UI with self-hosted Space Grotesk and Manrope, CMS-only media,
  active accessible navigation, and published-content-aware homepage sections and actions.
- Generate `robots.txt` at runtime so its sitemap URL uses the configured deployment origin.
- Pass the public `SITE_URL` into the Next.js build so static canonical and sitemap URLs match it.
- M3: sitemap and robots rules, Organization/Event JSON-LD, default social share image, and
  noindex 404 metadata.
- M2: internal contact endpoint with shared-secret protection, validation, honeypot, rate
  limits, message storage, SMTP notification, and an accessible no-JavaScript Next.js form.
- M1: resource documents use public/private Wagtail collections, direct `/media/documents/*`
  downloads are blocked in Caddy, and only validated documents use the public download route.

### Changed (refactoring before phase 3)
- Every source file is now at most 200 lines: `pages` and `core` models are packages, seed data
  lives in `apps/core/seeding/`, schemas in `lib/schemas/`, CSS in `styles/components/`, event,
  news and project views are separate modules, backend tests are split by topic.
- `IntroPage` abstract model replaces eight copies of the `intro` field (no migration).
- CI: `scripts/check_file_length.py` enforces the limit.
- No behaviour change, verified: no new migration, identical API payload structure (26 fixtures),
  identical seeded content, identical rendered HTML (17 pages), identical production CSS.

### Added (phase 2)
- Design system (tokens, Archivo self-hosted, CSS components), all public pages and views, honest
  empty states, navigation that shows only live pages.
- Signed revalidation webhook (HMAC, tags), Draft Mode preview with signed 10-minute tokens
  (`wagtail-headless-preview` 0.9.0), responsive WebP images, rich text resolved by the API.
- `seed_content` command (draft texts from the club documents), `has_time` on events, scheduler
  service, security headers compatible with the admin preview.
- 45 backend and 102 frontend tests, including contract tests on real API payloads.

### Added (phase 1)
- Phase 1 foundation: Django 5.2 + Wagtail 7.4 LTS backend, PostgreSQL, content models,
  editorial roles and approval workflow, read-only public API, `bootstrap_site` command.
- Next.js 16 frontend skeleton with a Zod-validated API client and contract tests.
- Docker Compose stack (PostgreSQL, backend, frontend, Caddy), GitHub Actions CI, Dependabot.
- ADR 0001–0005, inconsistency register, runbook skeleton.
