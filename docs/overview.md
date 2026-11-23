# Product overview

This is the anonymous `demo` branch. It always renders fictional records without Autodesk
sign-in or database access. The original sign-in and roles foundation remains on
[`main`](https://github.com/autodesk-platform-services/forma-risk-radar/tree/main).

Forma Risk Radar is a cross-project construction risk intelligence sample for Autodesk Forma,
the industry cloud formerly known as Autodesk Construction Cloud. Its scope is construction
project data rather than Forma Site Design.

## What the dashboard helps you review

The synthetic dashboard includes a portfolio command center, attention queue, project drill-down,
trends, location and company patterns, relationship evidence, and metric provenance. Recommendations
link to supporting synthetic records; source-shaped values remain distinct from application-derived metrics.

The model combines Issues, RFIs, Submittals, Forms, schedule activities, relationship evidence,
and supported Construction IQ extract shapes into three separate dimensions:

- **Risk** — the severity of the current condition.
- **Exposure** — how broadly the condition could affect a project or portfolio.
- **Momentum** — whether measured risk is improving, stable, or deteriorating.

Explore the [interactive Product Tour](https://product-tours.autodesk.com/psl/zvk0jpp), or follow
the [local demo quickstart](../README.md#quick-getting-started).

## Implementation status

The dashboard generates deterministic data in memory, makes no APS requests, and displays a
persistent synthetic-data banner. `DATA_MODE=autodesk` leaves this behavior unchanged. Autodesk
authentication endpoints return 404; `/api/readiness` reports the anonymous demo ready without a
database. See [Demo setup](setup.md#verification).

The canonical model, analytics, database schema/migrations, and provider/security libraries remain
available for reference and tests. OAuth handlers are retained outside the app route tree. They are
not active authentication or ingestion services on `demo`. See [branch source and retained fixes](demo-source.md).

The original sample's live ZIP/CSV mapping, ingestion orchestration, and persistence-backed queries
remain implementation work. Its [onboarding reference](live-onboarding.md) and
[live setup reference](reference-live-setup.md) apply to that design; configuring their environment
variables cannot enable live services on this branch.

## Data constraints

For the original live design, Construction IQ arrives through Data Connector batch extracts and uses
daily snapshots and diffs. [Autodesk documents a limit of 24 Data Connector jobs per account and
per user in a rolling 24-hour period](https://aps.autodesk.com/blog/specific-limit-jobs-data-connector-api).
Plan validation and retries against that budget.

Consult the [risk definition catalog](risk-definition-catalog.md) for formulas and denominators,
and [risk relationships](risk-relationships.md) for confidence and non-causal relationship evidence.
The [architecture](architecture.md) distinguishes the implemented foundation from the target design.

The README's **Advanced sample** badge describes sample complexity; it is not a certification.
