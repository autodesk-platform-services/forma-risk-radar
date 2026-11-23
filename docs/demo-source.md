# Demo branch source and boundaries

The anonymous edition is published as the `demo` branch of
[`autodesk-platform-services/forma-risk-radar`](https://github.com/autodesk-platform-services/forma-risk-radar/tree/demo).
The original sign-in, roles, and provider foundation remains on
[`main`](https://github.com/autodesk-platform-services/forma-risk-radar/tree/main).

## Source and retained fixes

This branch starts from main commit
[`32aeac72`](https://github.com/autodesk-platform-services/forma-risk-radar/commit/32aeac72)
and ports the anonymous runtime and presentation work from the standalone demo at
[`53bac5a69cbde152fe095c7e124431170fc6a74d`](https://github.com/rachermatt/forma-risk-radar-demo/commit/53bac5a69cbde152fe095c7e124431170fc6a74d).
It is not a replacement of the shared code with that older snapshot.

The branch keeps the current shared reliability and security fixes: missing-data/provenance
handling, deadline validation, safe source-date displays, the portable test launcher, migration
checksum handling, security headers, and the reviewed dependency-install script policy. It also
uses the Next.js 16.4.6 dependency patch; [package metadata](../package.json) and
[the lockfile](../package-lock.json) record the resolved dependencies.

The retained [authentication diagnostics](../src/lib/auth/diagnostics.ts),
[reference handlers](../src/lib/auth/reference-routes/), database, and provider libraries remain
available to tests. Their presence does not expose sign-in routes or connect the dashboard to a
database or Autodesk hub.

## Runtime boundary

- The [page](../src/app/page.tsx) uses the synthetic in-memory generator unconditionally,
  including when `DATA_MODE=autodesk` is set.
- The [proxy](../src/proxy.ts) blocks `/api/aps` and its child paths with 404, without an
  Autodesk redirect or authentication cookies. OAuth handlers live outside `src/app`.
- [Readiness](../src/app/api/readiness/route.ts) reports `mode: "demo"`,
  `database: "not-required"`, and `liveData: "synthetic-demo"`.
- No credentials, environment file, database, seed, or session maintenance is needed to serve
  the anonymous dashboard. [Demo boundary tests](../tests/demo-only.test.ts) protect this contract.

The [live setup reference](reference-live-setup.md), [onboarding reference](live-onboarding.md),
and detailed backend design are preserved for the original sample. Changing their settings
cannot activate live services on this branch. Start with [Demo setup](setup.md) to run it.
