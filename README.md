# Forma Risk Radar — Demo

![Platforms](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey.svg)
[![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
![Level: Advanced sample](https://img.shields.io/badge/Level-Advanced%20sample-orange.svg)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## Objective

Help construction teams identify which projects and records need attention, understand their
exposure, and track whether risk is improving or deteriorating. Forma Risk Radar brings portfolio
priorities, trends, hotspots, and supporting evidence into one dashboard. [Product overview](docs/overview.md).

This `demo` branch is anonymous and always synthetic, even with `DATA_MODE=autodesk`.
For the original sign-in and roles foundation, use [`main`](https://github.com/autodesk-platform-services/forma-risk-radar/tree/main).

## Short Demo

[Explore the interactive Forma Risk Radar Product Tour](https://product-tours.autodesk.com/psl/zvk0jpp).

[![Forma Risk Radar dashboard — open the Product Tour](thumbnail.png)](https://product-tours.autodesk.com/psl/zvk0jpp)

## Quick Getting Started

Prerequisites: **Node.js 22+**, npm, and Git.

```bash
git clone --branch demo --single-branch https://github.com/autodesk-platform-services/forma-risk-radar.git
cd forma-risk-radar
npm ci
npm run dev
```

Open [http://localhost:8080](http://localhost:8080). No sign-in, Autodesk credentials,
database, seed command, or environment file is required.

For local setup, deployment, and troubleshooting, see [Demo setup](docs/setup.md).
For architecture, security, and metric definitions, use the [documentation index](docs/README.md).

## Contribution Guidelines

Report bugs and propose improvements through [GitHub issues](https://github.com/autodesk-platform-services/forma-risk-radar/issues).
See the [contribution guide](docs/contributing.md) for development checks and pull request guidance.

## License

This sample is licensed under the terms of the [MIT License](LICENSE).

Autodesk, Autodesk Forma, and Autodesk Platform Services are trademarks of Autodesk, Inc.

## Author

**Matt Racher** ([repository commit history](https://github.com/autodesk-platform-services/forma-risk-radar/commits/)).
