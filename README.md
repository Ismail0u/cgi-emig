# CGI EMIG – official website / site officiel

## English

Source code of the official website of the **Club Génie Industriel (CGI)** of the École des Mines,
de l'Industrie et de la Géologie (EMIG), Niamey, Niger. Motto: *Innovation – Rigueur – Performance*.

**Status:** M1–M6 implementation is present in the repository. Real content remains subject to
Bureau validation. Clearly marked demonstration content can be loaded only for local or
preproduction presentation; see [`docs/ROADMAP.md`](docs/ROADMAP.md).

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

**État :** les implémentations M1 à M6 sont présentes dans le dépôt. Les textes réels restent des
brouillons jusqu'à validation du Bureau. Les données de démonstration sont identifiées `[DÉMO]`
et peuvent être chargées ou retirées via `seed_demo_data`; voir [`docs/ROADMAP.md`](docs/ROADMAP.md).

Le backend (Wagtail) est la source de vérité du contenu et expose une API publique en lecture
seule ; le frontend (Next.js) la présente. L'interface est en français ; le code, les commits et la
documentation technique sont en anglais. Démarrage rapide et règles : voir
[`CONTRIBUTING.md`](CONTRIBUTING.md).

**Licence :** code sous licence MIT. Les noms, logos et éléments identitaires du CGI, de la CI-CGI,
du LERM AZIMUT-CGI et de l'EMIG en sont **exclus** ([`TRADEMARKS.md`](TRADEMARKS.md)).
