# Documentation

This is the anonymous `demo` branch: synthetic data is unconditional, no credentials or database
are needed, and Autodesk authentication routes are disabled even with `DATA_MODE=autodesk`.
Start with [Demo setup](setup.md), the [quickstart](../README.md#quick-getting-started), or the
[interactive Product Tour](https://product-tours.autodesk.com/psl/zvk0jpp). For the original sign-in
and roles foundation, use [`main`](https://github.com/autodesk-platform-services/forma-risk-radar/tree/main).

| Read when you need | Guide |
|---|---|
| Product purpose, risk dimensions, and current implementation status | [Product overview](overview.md) |
| Anonymous installation, deployment, verification, and troubleshooting | [Demo setup](setup.md) |
| Source demo commit, branch boundaries, and retained shared fixes | [Demo source](demo-source.md) |
| Development checks, dependency policy, and pull requests | [Contribution guidelines](contributing.md) |
| Demo runtime and retained provider/persistence design | [Architecture](architecture.md) |
| Anonymous security boundary and retained backend design | [Security](security.md) |

## Original sample references

These guides are retained for the original sample and future implementation work. They do not
activate authentication, customer-data ingestion, database services, or extract jobs on `demo`.

| Reference | Contents |
|---|---|
| [Live setup reference](reference-live-setup.md) | Original environment variables, APS configuration, PostgreSQL, and migrations |
| [Live onboarding reference](live-onboarding.md) | Original scopes, entitlement checks, and a deliberate external extract |

The detailed research remains available for implementation and review. It distinguishes documented
behavior, account observations requiring revalidation, and application-derived definitions.

| Evidence and definitions | Contents |
|---|---|
| [Feasibility assessment](feasibility-assessment.md) | Source feasibility, constraints, and proposed delivery scope |
| [Autodesk data map](autodesk-data-map.md) | Metric-to-source mapping and source limitations |
| [Risk definition catalog](risk-definition-catalog.md) | Formulas, denominators, provenance, and interpretation |
| [Risk relationships](risk-relationships.md) | Relationship confidence and non-causal conversion evidence |

Treat implementation proposals in the research as proposals. The [original live activation gate](live-onboarding.md#readiness-acceptance)
applies to the original design. This branch's [readiness endpoint](setup.md#verification) reports
synthetic demo availability only.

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
- Retained OAuth reference code logs an allowlisted operation stage, a correlation UUID, and a safe
  exception classification. Exception messages, stacks, tokens, cookies, and request URLs
  are not logged. Its handlers are not exposed as HTTP routes on this branch.

See [date assessment](../src/lib/risk/due-date.ts), [risk rules](../src/lib/risk/metrics.ts),
[warning projection](../src/lib/risk/data-quality.ts), and [authentication diagnostics](../src/lib/auth/diagnostics.ts).
