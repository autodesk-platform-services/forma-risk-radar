# Forma Risk Radar

![Platforms](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey.svg)
[![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
![Level: Advanced sample](https://img.shields.io/badge/Level-Advanced%20sample-orange.svg)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Author: **Matt Racher** ([repository commit history](https://github.com/autodesk-platform-services/forma-risk-radar/commits/)).
The Level badge describes sample complexity; it is not a certification.

Forma Risk Radar is a cross-project construction risk intelligence dashboard for Autodesk Forma,
the industry cloud formerly known as Autodesk Construction Cloud. It is not a Forma Site Design
application.

The dashboard combines Issues, RFIs, Submittals, Forms, schedule activities, relationship evidence,
and supported Construction IQ extracts into three deliberately separate dimensions:

- **Risk** — the severity of the current condition.
- **Exposure** — how broadly the condition could affect a project or portfolio.
- **Momentum** — whether measured risk is improving, stable, or deteriorating.

The runnable demo includes a portfolio command center, project drill-down, trends, location and
company patterns, relationship evidence, and metric provenance. Recommendations link to supporting
records; Autodesk-provided values remain distinct from application-derived metrics.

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

**Optional persistence exercise:** the dashboard generates deterministic data in memory and works
without a seed. To populate a separate local PGlite store, run:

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

`npm test` discovers TypeScript tests without shell globbing and fails if no files are found.
CI validates Windows and Linux on Node 22 and 24, including an `autocrlf=true` checkout.
SQL files use LF; migration checks normalize legacy CRLF without accepting SQL edits.

Dependency installation uses a version-pinned `allowScripts` policy for the required
`@tailwindcss/oxide` and `esbuild` setup scripts. The optional `fsevents` install script is
denied. Review and update those pins deliberately when updating dependencies; do not globally
enable every dependency script. See [npm's install-script policy](https://docs.npmjs.com/cli/v11/using-npm/config/#allow-scripts).

See [setup](docs/setup.md) for optional persistence, PostgreSQL migrations, and the runtime privilege
model. `seed:demo` is idempotent and is never a prerequisite for `npm run dev`.

## Live Autodesk activation and known limitations

`DATA_MODE=autodesk` is an activation check, not a completed live-data switch. It renders a safe
activation page, withholds the synthetic dashboard, and causes `/api/readiness` to return
`503 activation-required`. `/api/health` remains a liveness endpoint.

To opt in to the implemented OAuth/configuration checks, [create an APS Traditional Web
App](https://get-started.aps.autodesk.com/), register its exact callback, have the hub administrator
register its Client ID, and configure the reviewed scopes and session storage. Then deliberately set
`DATA_MODE=autodesk` and visit `/api/aps/login`. The [live onboarding guide](docs/live-onboarding.md)
provides the scoped recipe and a manual first `ONE_TIME` extract procedure.

Sign-in does not activate live analytics or submit an extract. ZIP/CSV mapping, ingestion
orchestration, authorization-scoped database queries, and account-specific validation remain required.

Construction IQ data arrives through Data Connector batch extracts, so the intended product is a
daily snapshot-and-diff system rather than a real-time feed. [Autodesk documents a limit of 24 Data
Connector jobs per account and per user in a rolling 24-hour period](https://aps.autodesk.com/blog/specific-limit-jobs-data-connector-api);
plan first-run validation and retries against that budget.

## Documentation

- [Live onboarding](docs/live-onboarding.md) — APS provisioning, scoped opt-in, and one manual extract
- [Setup reference](docs/setup.md) — environment, persistence, validation, and troubleshooting
- [Documentation index](docs/README.md) — architecture, security, and the retained research/evidence

## License

This sample is licensed under the terms of the [MIT License](LICENSE).

Autodesk, Autodesk Forma, and Autodesk Platform Services are trademarks of Autodesk, Inc.
