# Security policy

## Reporting a vulnerability

Do **not** open a public issue. Write to **club.industriel.emig@gmail.com** with the subject
`[SECURITY]`, describing the problem and how to reproduce it. You will get an acknowledgement
as soon as a maintainer reads it (target: within 7 days; this is a volunteer student project).

## Scope and principles

- The public API is read-only; the Wagtail admin is served on a separate host.
- Secrets live in `.env` / the host, never in the repository.
- Dependencies are pinned and monitored by Dependabot; CI runs `pip-audit` and `npm audit`.
- Personal data is minimised: people, partners and student teams are published only with a
  recorded consent (see `docs/adr/`).
