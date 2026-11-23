# Anonymous demo setup

## Requirements

Use Node.js 22 or newer, npm, and Git. This `demo` branch requires no Autodesk account, APS app,
credentials, database server, database seed, or environment file.

## Run locally

```bash
git clone --branch demo --single-branch https://github.com/autodesk-platform-services/forma-risk-radar.git
cd forma-risk-radar
npm ci
npm run dev
```

Open [http://localhost:8080](http://localhost:8080).

The page always reads deterministic fictional records from the [demo generator](../src/lib/demo/generator.ts).
Setting `DATA_MODE=autodesk` does not switch this branch to live data or require sign-in. The
original sample's OAuth handlers are retained as [library reference code](../src/lib/auth/reference-routes/)
and are not registered as HTTP routes. The [proxy](../src/proxy.ts) returns 404 for `/api/aps`
and its child paths, without an Autodesk redirect or authentication cookies.

## Production build

```bash
npm run build
npm start
```

Both servers default to port 8080. Deploy to a host that supports a Node.js/Next.js server;
publishing a Git branch does not host the app, and this is not a static GitHub Pages export.
Optionally set `APP_ORIGIN` to the deployment's HTTPS origin for social metadata. Do not configure
Autodesk credentials or database access for this demo. See [layout metadata](../src/app/layout.tsx)
and the [server commands](../package.json).

## Verification

```bash
npm run typecheck
npm test
npm run build
```

[`GET /api/health`](../src/app/api/health/route.ts) reports liveness.
[`GET /api/readiness`](../src/app/api/readiness/route.ts) reports `status: "ready"`, `mode: "demo"`,
`database: "not-required"`, and `liveData: "synthetic-demo"`. This describes demo availability,
not live Autodesk readiness. See the [demo boundary tests](../tests/demo-only.test.ts).

## Troubleshooting

If port 8080 is occupied, select another port:

```bash
npm run dev -- --port 8082
```

Open [http://localhost:8082](http://localhost:8082) in that case. Filters and record links operate
on the synthetic dataset; they do not update an Autodesk hub.

## Original sample and retained libraries

For the original sign-in, roles, APS provider, and persistence design, use
[`main`](https://github.com/autodesk-platform-services/forma-risk-radar/tree/main). The retained
[live setup reference](reference-live-setup.md) and [onboarding reference](live-onboarding.md)
describe that sample, not active services on this branch. Live ZIP/CSV ingestion and
persistence-backed dashboard queries remain implementation work in that design.

Database migrations, `seed:demo`, session maintenance, and backend libraries remain for reference
and testing. They are not prerequisites or running services of the anonymous demo. See the
[branch source and retained fixes](demo-source.md) and [contribution guide](contributing.md).
