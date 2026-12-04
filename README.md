# CGI EMIG – official website / site officiel

## English

Source code of the official website of the **Club Génie Industriel (CGI)** of the École des Mines,
de l'Industrie et de la Géologie (EMIG), Niamey, Niger. Motto: *Innovation – Rigueur – Performance*.

**Status:** phase 2 (design system, pages, preview, revalidation). Content is drafted from the
club's documents and stays unpublished until the Bureau validates it; see [`CHANGELOG.md`](CHANGELOG.md).

| Part | Technology |
|---|---|
| `backend/` | Django 5.2, Wagtail 7.4 LTS (CMS and read-only public API), PostgreSQL |
| `frontend/` | Next.js 16 (App Router), strict TypeScript, Zod |
| `infra/`, `docker-compose.yml` | Docker Compose, Caddy (HTTPS) |
| `docs/` | ADRs, architecture, runbook, inconsistency register |

Quick start, checks and rules: [`CONTRIBUTING.md`](CONTRIBUTING.md). Architecture decisions:
[`docs/adr/`](docs/adr/). Security: [`SECURITY.md`](SECURITY.md).

**License:** the code is MIT. The names, logos and visual identity of CGI, CI-CGI, LERM AZIMUT-CGI
and EMIG are **excluded** from the license ([`TRADEMARKS.md`](TRADEMARKS.md)).

## Français

Code source du site officiel du **Club Génie Industriel (CGI)** de l'École des Mines, de
l'Industrie et de la Géologie (EMIG), à Niamey. Devise : *Innovation – Rigueur – Performance*.

**État :** phase 2 (design system, pages, prévisualisation, revalidation). Les textes sont des brouillons tirés des documents du club, non publiés tant que le Bureau ne les valide pas.

Le backend (Wagtail) est la source de vérité du contenu et expose une API publique en lecture
seule ; le frontend (Next.js) la présente. L'interface est en français ; le code, les commits et la
documentation technique sont en anglais. Démarrage rapide et règles : voir
[`CONTRIBUTING.md`](CONTRIBUTING.md).

**Licence :** code sous licence MIT. Les noms, logos et éléments identitaires du CGI, de la CI-CGI,
du LERM AZIMUT-CGI et de l'EMIG en sont **exclus** ([`TRADEMARKS.md`](TRADEMARKS.md)).
