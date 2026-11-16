# Product overview

Forma Risk Radar is a cross-project construction risk intelligence sample for Autodesk Forma,
the industry cloud formerly known as Autodesk Construction Cloud. Its scope is construction
project data rather than Forma Site Design.

## What the dashboard helps you review

The synthetic dashboard includes a portfolio command center, attention queue, project drill-down,
trends, location and company patterns, relationship evidence, and metric provenance. Recommendations
link to supporting records; Autodesk-provided fields remain distinct from application-derived metrics.

The model combines Issues, RFIs, Submittals, Forms, schedule activities, relationship evidence,
and supported Construction IQ extract shapes into three separate dimensions:

- **Risk** — the severity of the current condition.
- **Exposure** — how broadly the condition could affect a project or portfolio.
- **Momentum** — whether measured risk is improving, stable, or deteriorating.

Explore the [interactive Product Tour](https://product-tours.autodesk.com/psl/zvk0jpp), or follow
the [local demo quickstart](../README.md#quick-getting-started).

## Implementation status

The synthetic dashboard, canonical model, deterministic analytics, PostgreSQL/PGlite schema and
migrations, secure OAuth foundation, and guarded Autodesk provider contracts are implemented.
The demo generates deterministic data in memory, makes no APS requests, and displays a persistent
synthetic-data banner. An optional database seed is a separate persistence exercise; the current
demo dashboard does not read that store. See [Setup](setup.md#2-quick-start--demo-mode).

Live Data Connector ZIP/CSV mapping, ingestion orchestration, and persistence-backed dashboard
queries are not implemented. `DATA_MODE=autodesk` displays an activation gate, withholds the
synthetic dashboard, and causes `/api/readiness` to return `503 activation-required`.
`/api/health` remains a liveness endpoint. Sign-in does not activate live analytics or submit an
extract. The [live onboarding guide](live-onboarding.md) covers the implemented authentication
checks, a deliberate manual extract, and the remaining acceptance gates.

## Data constraints

Construction IQ arrives through Data Connector batch extracts, so the intended live design uses
daily snapshots and diffs. [Autodesk documents a limit of 24 Data Connector jobs per account and
per user in a rolling 24-hour period](https://aps.autodesk.com/blog/specific-limit-jobs-data-connector-api).
Plan validation and retries against that budget.

Consult the [risk definition catalog](risk-definition-catalog.md) for formulas and denominators,
and [risk relationships](risk-relationships.md) for confidence and non-causal relationship evidence.
The [architecture](architecture.md) distinguishes the implemented foundation from the target design.

The README's **Advanced sample** badge describes sample complexity; it is not a certification.
