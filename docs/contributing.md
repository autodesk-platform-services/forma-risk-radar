# Contribution guidelines

This guide applies to the anonymous `demo` branch. For the original sign-in, roles, and APS
integration work, use [`main`](https://github.com/autodesk-platform-services/forma-risk-radar/tree/main).

Use [GitHub issues](https://github.com/autodesk-platform-services/forma-risk-radar/issues) to report
bugs or discuss proposed improvements. Include reproduction steps, expected and actual behavior,
your operating system, and Node.js/npm versions. Remove credentials, signed URLs, and customer data
from examples and logs.

## Develop locally

Start with the [demo quickstart](../README.md#quick-getting-started). Use a branch for your change
and keep each pull request focused on one problem. The synthetic demo requires neither Autodesk
credentials, a database, a seed, nor an environment file. Consult [Demo setup](setup.md) for
installation and deployment.

## Validate changes

Run the checks relevant to your change. Before submitting code changes, run:

```bash
npm run typecheck
npm test
npm run build
npm audit
```

`npm test` uses [the native discovery launcher](../scripts/run-tests.mjs) to pass explicit TypeScript
test paths to Node without shell globbing. It preserves the React server condition and TypeScript
loader, fails if no tests are found, and propagates test failures.

[CI](../.github/workflows/ci.yml) validates Windows and Linux on Node.js 22 and 24, including an
`autocrlf=true` checkout, the commands above, and a dependency audit that fails on high or critical
vulnerabilities. Add regression coverage when a bug or behavior change needs it; documentation-only
changes should verify affected links, commands, and implementation claims.

## Maintain project boundaries

- Preserve anonymous access and the unconditional synthetic data source, including when
  `DATA_MODE=autodesk` is set. Keep `/api/aps` routes disabled; this branch must not request a live extract.
- Preserve source provenance, missing-data behavior, and relationship confidence. See the
  [risk definitions](risk-definition-catalog.md) and [relationship guidance](risk-relationships.md).
- Keep secrets in gitignored local configuration. Follow the [security guide](security.md).
- SQL files use LF through [`.gitattributes`](../.gitattributes). Baseline checksum verification
  normalizes legacy CRLF, but SQL edits require a new immutable migration. See the
  [retained database setup](reference-live-setup.md#why-there-is-no-database-to-install).
- Dependency installation uses a version-pinned `allowScripts` policy for required `@tailwindcss/oxide`
  and `esbuild` setup scripts. The optional `fsevents` install script is denied. Review those pins
  when updating dependencies; do not globally enable dependency scripts. See
  [npm's install-script policy](https://docs.npmjs.com/cli/v11/using-npm/config/#allow-scripts).

## Submit a pull request

Target `demo` for changes to this anonymous edition. Discuss changes intended for the original
sample against `main` separately. Explain the problem, the resulting behavior, and how you validated it. Include
screenshots for visual changes and note any implementation limitations or setup changes. Update the
relevant guide in `docs/`; keep the root README focused on the objective, tour, and quickstart.

Contributions use the repository's [MIT License](../LICENSE).
