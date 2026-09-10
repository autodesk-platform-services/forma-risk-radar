# Forma Risk Radar

![Platforms](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey.svg)
[![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Forma Risk Radar is a cross-project construction risk intelligence dashboard for Autodesk Forma,
the industry cloud formerly known as Autodesk Construction Cloud. It is not a Forma Site Design
application.

The dashboard combines Issues, RFIs, Submittals, Forms, schedule activities, relationship evidence,
and supported Construction IQ extracts into three deliberately separate dimensions:

- **Risk** — the severity of the current condition.
- **Exposure** — how broadly the condition could affect a project or portfolio.
- **Momentum** — whether measured risk is improving, stable, or deteriorating.

The runnable demo includes a portfolio command center, attention queue, project drill-down, evidence
drawer, trends and velocity, multi-domain location hotspots, concentration and recurrence views,
burn-down, company risk patterns, safety and checklist leading indicators, cost-impact evidence,
RFI cause intelligence, relationship conversion evidence, and metric provenance. Autodesk-provided
values remain distinct from application-derived metrics, and derived recommendations link back to
their supporting records without claiming causality.

> **Implementation status:** the synthetic dashboard, canonical model, deterministic analytics,
> PostgreSQL/PGlite schema and migrations, secure OAuth foundation, and guarded read-only Autodesk
> provider contracts are implemented. Live Data Connector ZIP/CSV mapping, ingestion orchestration,
> and persistence-backed dashboard queries are not implemented. Autodesk mode therefore fails closed
> behind an activation gate and never presents synthetic data as live portfolio data.

![Forma Risk Radar dashboard](thumbnail.png)

## Usage

Run the synthetic demo locally:

```bash
npm install
npm run dev
```

Open [http://localhost:8080](http://localhost:8080). Demo mode is the default, requires no Autodesk
credentials, makes no APS requests, and labels generated evidence as synthetic throughout the UI.

The demo data is deterministic and generated in memory for the dashboard. To exercise the executable
persistence schema and populate a local PGlite store separately, run:

```bash
npm run seed:demo
```

The seeded database is the persistence target for the future ingestion/query path; the current demo
page does not read its dashboard data from that store.

## Development

### Prerequisites

- Node.js 22 or newer
- npm (included with Node.js)
- Git

PostgreSQL, Docker, and Autodesk credentials are not required for demo development. Local persistence
uses PGlite, an in-process PostgreSQL-compatible runtime, at `.data/pg` by default.

### Local setup

```bash
git clone https://github.com/autodesk-platform-services/forma-risk-radar.git
cd forma-risk-radar
cp .env.example .env.local
npm install
npm run seed:demo
npm run dev
```

The supplied environment template defaults to `DATA_MODE=demo`. Keep real credentials in
`.env.local`; that file is gitignored.

### Validation

```bash
npm run typecheck
npm test
npm run build
npm audit
```

The seed is idempotent. Set `PGLITE_DIR` to use another local data directory. An external PostgreSQL
server is optional; when used, apply the immutable migration plan with the dedicated DDL credential
before starting the app or seeding:

```bash
MIGRATION_DATABASE_URL='postgres://migration_user:password@localhost/forma_risk_radar' npm run db:migrate
DATABASE_URL='postgres://app_user:password@localhost/forma_risk_radar' npm start
```

Use a DML-only role for `DATABASE_URL`. The web runtime verifies migration checksums but does not apply
DDL. See the setup and security documentation for the complete environment and privilege model.

## Live Autodesk activation and known limitations

`DATA_MODE=autodesk` is an activation check, not a completed live-data switch. It renders a safe
activation page, withholds the synthetic dashboard, and causes `/api/readiness` to return
`503 activation-required`. `/api/health` remains a liveness endpoint.

The implemented foundation includes:

- APS authorization-code OAuth with PKCE and an explicit reviewed scope list;
- encrypted, server-side token persistence with bounded session lifetimes and audited maintenance;
- read-only REST provider boundaries plus a named, budgeted Data Connector request operation;
- bounded response bodies and downloads, exact download-host allowlisting, retry controls, and a
  durable per-account Data Connector quota/in-flight ledger; and
- an executable PostgreSQL schema with versioned migrations and provenance storage.

Before a live dashboard can be enabled, the following work remains:

- map and validate the downloaded Data Connector ZIP/CSV tables into canonical records;
- implement scheduled snapshot/diff ingestion and persistence orchestration;
- implement authorization-scoped, persistence-backed dashboard queries;
- validate the live hub region, runtime column shapes, enum values, and job-state literals;
- confirm the account and project authorization boundary from server-derived identity; and
- validate the first bounded extract deliberately. No extract job is submitted automatically.

Construction IQ data arrives through Data Connector batch extracts, so the intended product is a
daily snapshot-and-diff system rather than a real-time feed. [Autodesk documents a limit of 24 Data
Connector jobs per account and per user in a rolling 24-hour period](https://aps.autodesk.com/blog/specific-limit-jobs-data-connector-api);
plan first-run validation and retries against that budget.

## Documentation

- [Feasibility assessment](docs/feasibility-assessment.md) — supported sources, constraints, and V1 scope
- [Autodesk data map](docs/autodesk-data-map.md) — requested metrics mapped to documented or observed sources
- [Risk definition catalog](docs/risk-definition-catalog.md) — versioned formulas, denominators, and interpretation
- [Risk relationships](docs/risk-relationships.md) — relationship confidence and non-causal conversion evidence
- [Architecture](docs/architecture.md) — providers, persistence, analytics, and activation boundaries
- [Setup](docs/setup.md) — environment variables, APS configuration, PostgreSQL, and troubleshooting
- [Security](docs/security.md) — threat model, secrets, sessions, authorization, and data flow

## License

This sample is licensed under the terms of the [MIT License](LICENSE).

Autodesk, Autodesk Forma, and Autodesk Platform Services are trademarks of Autodesk, Inc.
