# ADR 0005: Hosting: a single VPS with Docker Compose and Caddy

**Status:** Proposed (not yet confirmed by the Bureau)

## Context
Limited budget, international payment difficult from Niger, maintainers are students.

## Decision
Option A: one VPS (about 2 vCPU / 4 GB, estimated 66-72 EUR per year at the reference provider, to re-quote) running PostgreSQL, backend, frontend and Caddy. The account is opened in the club's name, with the payment method managed by the Treasurer, never on a personal account. The API is reachable only on the private network.

## Alternatives
Option B: frontend on a managed host, backend on a VPS. The VPS is still required, so savings are nil and CORS/preview/deployment complexity grows.

## Consequences
Single point of failure, mitigated by encrypted daily dumps copied off the server and a restore test before go-live and every quarter (phase 4). Payment method and provider prices/availability: to verify.
