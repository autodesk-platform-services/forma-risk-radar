# Documentation

Start with the [demo quickstart](../README.md#quick-getting-started) or the
[interactive Product Tour](https://product-tours.autodesk.com/psl/zvk0jpp). For the implemented authentication and
provider foundation, use [live onboarding](live-onboarding.md); live ingestion and dashboard
queries remain unfinished.

| Read when you need | Guide |
|---|---|
| Product purpose, risk dimensions, and current implementation status | [Product overview](overview.md) |
| APS registration, explicit scopes, and a deliberate manual extract | [Live onboarding](live-onboarding.md) |
| Environment variables, PGlite/PostgreSQL, migrations, and troubleshooting | [Setup reference](setup.md) |
| Development checks, dependency policy, and pull requests | [Contribution guidelines](contributing.md) |
| Providers, persistence, analytics, and activation boundaries | [Architecture](architecture.md) |
| Secrets, sessions, authorization, and data flow | [Security](security.md) |

The detailed research remains available for implementation and review. It distinguishes documented
behavior, account observations requiring revalidation, and application-derived definitions.

| Evidence and definitions | Contents |
|---|---|
| [Feasibility assessment](feasibility-assessment.md) | Source feasibility, constraints, and proposed delivery scope |
| [Autodesk data map](autodesk-data-map.md) | Metric-to-source mapping and source limitations |
| [Risk definition catalog](risk-definition-catalog.md) | Formulas, denominators, provenance, and interpretation |
| [Risk relationships](risk-relationships.md) | Relationship confidence and non-causal conversion evidence |

Treat implementation proposals in the research as proposals. The [current activation gate](live-onboarding.md#readiness-acceptance)
is the operational status; successful OAuth or a downloaded ZIP does not establish a live dashboard.

## Data-quality and deadline policy

- Null, `NaN`, and infinite weighted inputs are missing evidence, not zero risk. A suppressed
  composite does not establish Low severity; known CIQ floors and critical-overdue evidence
  still apply. Record-filtered portfolio composites remain explicitly uncalculated.
- A date-only `YYYY-MM-DD` deadline is due through its calendar day. The common assessment
  helper supports a supplied project IANA timezone; without one it uses the calendar date in
  the as-of value, including an explicit offset, with UTC for offset-free timestamps. The
  current synthetic scope has no project timezone mapping, so the as-of policy is used.
  Timestamp deadlines retain instant semantics. The server OS timezone never supplies a default.
- Malformed or impossible due dates are unknown, not on time. They produce identity-scoped
  warnings in Data provenance and a zero-point attention warning; no overdue points or
  duration are invented. Date displays show `Invalid source date` rather than throwing.
- OAuth failure logs contain an allowlisted operation stage, a correlation UUID, and a safe
  exception classification. Exception messages, stacks, tokens, cookies, and request URLs
  are not logged; browser responses remain generic and durable audit failures remain closed.

See [date assessment](../src/lib/risk/due-date.ts), [risk rules](../src/lib/risk/metrics.ts),
[warning projection](../src/lib/risk/data-quality.ts), and [authentication diagnostics](../src/lib/auth/diagnostics.ts).
