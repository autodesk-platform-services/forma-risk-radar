# Live Autodesk onboarding — reference only

> **Branch context:** these instructions apply to the original sample on
> [`main`](https://github.com/autodesk-platform-services/forma-risk-radar/tree/main), not the
> anonymous `demo` runtime. On this branch, the page stays synthetic, `/api/aps` routes return
> 404, and demo readiness needs no database even with `DATA_MODE=autodesk`. Use [Demo setup](setup.md).

This retained guide covers the original OAuth, Hub Admin region probe, and Data Connector provider
contracts. The original sample's Autodesk mode uses an activation gate; ZIP/CSV ingestion and
persistence-backed dashboard queries remain unfinished. See the retained [provider boundaries](../src/lib/providers/autodesk/index.ts)
and [main readiness route](https://github.com/autodesk-platform-services/forma-risk-radar/blob/main/src/app/api/readiness/route.ts).

## Provision the app and account access

1. Follow the [APS getting-started guide](https://get-started.aps.autodesk.com/) to create a
   developer hub and a **Traditional Web App** in its Applications page. Configure API Access for
   the Autodesk Construction Cloud/Forma APIs used below; enable Data Management separately if
   you will use its hub-discovery API. Keep the Client Secret on the server.
2. Register `http://localhost:8080/api/aps/callback` as the local callback and copy that exact value
   to `APS_CALLBACK_URL`. Register the deployment's HTTPS callback separately. APS requires the
   configured callback to match exactly. [APS app configuration](https://get-started.aps.autodesk.com/).
3. Have the hub administrator add this Client ID under **Hub Admin → Custom integrations → Add
   custom integration**, then review the resulting access. Autodesk warns that an integration
   without an associated SSA can receive immediate hub-administrator access; an SSA-linked
   integration requires project invitations and permissions. Registering a Client ID is a
   separate decision from OAuth consent. [Current integration procedure and access model](https://help.autodesk.com/cloudhelp/ENG/Docs-Admin/files/hub-administration/Custom_Integrations.html).
4. Confirm the selected user can open **Insight → Data Connector**. Project administrators can
   extract their current project; members with Executive Overview access can select hub-wide or
   project data. API scopes do not grant that product entitlement or expand the user's approved
   project boundary. [Data Connector access](https://help.autodesk.com/cloudhelp/ENG/Docs-Insight/files/Data_Connector.html).

Confirm the account's data region and the approved location for downloads, database, logs, and
backups before transferring customer extracts. This sample accepts only `US` and `EMEA` in
`ACC_REGION`; do not substitute a nearby supported region for an account hosted elsewhere.
The provider's region probe must be explicitly invoked by future orchestration; changing an
environment variable does not run it. [Provider region handling](../src/lib/providers/autodesk/auth.ts),
[configuration validation](../src/lib/providers/autodesk/config.ts), [security residency requirements](security.md#9-data-residency-minimisation-and-pii).

## Configure only the implemented operations

In a checkout of `main`, copy its [environment template](https://github.com/autodesk-platform-services/forma-risk-radar/blob/main/.env.example)
to `.env.local`. Keep `DATA_MODE=demo` until the following configuration has
been reviewed. The proposed scope recipe for this provider boundary is:

```dotenv
APS_SCOPES="data:read data:create account:read"
```

APS defines `data:read` for data reads, `data:create` for creation, and `account:read` for entitled
account reads; individual endpoint references determine which scopes a call requires.
[Official scope catalog](https://aps.autodesk.com/en/docs/oauth/v2/overview%20%20/scopes).

This is an explicit, reviewable **example**, not a claim that a live account has passed acceptance
or that a universal minimum has been proved. The scope-to-operation mapping is:

| Implemented operation | Scope in the example | Primary reference and acceptance check |
|---|---|---|
| Hub Admin region probe: `GET /construction/admin/v1/accounts/{accountId}/projects?limit=1` | `account:read` | Review the [exact roster endpoint reference](https://aps.autodesk.com/en/docs/acc/v1/reference/http/admin-accounts-accountidprojects-GET/). The [current Admin user-project endpoint](https://aps.autodesk.com/en/docs/acc/v1/reference/http/admin-usersuseridprojects-GET) explicitly documents `account:read`; confirm the roster endpoint's Resource Information and successful authorized region probe before acceptance. |
| Deliberate extract creation: `POST /data-connector/v1/accounts/{accountId}/requests` | `data:create` | [Current POST reference](https://aps.autodesk.com/en/docs/acc/v1/reference/http/data-connector-requests-POST/); Autodesk's [published API-reference screenshot](https://static.au-uw2-prd.autodesk.com/Class_Presentation_CS502585_ClassPresentation-CS502585-Yang-AU2022.pdf) identifies `data:create`. Check current Resource Information before submitting the single validation job. |
| Discover request jobs, read a job, list files, request a signed download URL | `data:read` | Follow the GET operations in the [official Data Connector collection](https://github.com/autodesk-platform-services/aps-data-connector-postman.collection/blob/main/Data%20Connector.postman_collection.json) and [Data Connector API tutorial](https://aps.autodesk.com/en/docs/acc/v1/tutorials/data-connector/); verify each current endpoint's scope and response in the controlled run. |

For a separate Data Connector-only API-client validation, review `data:read data:create` without
`account:read`; the latter is included above specifically for the Hub Admin probe.

**Live minimum-scope verification: Insufficient Data.** Missing: current per-endpoint Resource
Information and successful calls for the configured app, identity, hub, and region. The public
Autodesk collection requests `data:read data:write data:create` and includes request PATCH/DELETE
operations; it is not evidence that this sample needs `data:write`. Do not add it or
`account:write` automatically after a 403. First distinguish API Access, integration registration,
user entitlement, project visibility, region, and OAuth scope failures. [Official collection](https://github.com/autodesk-platform-services/aps-data-connector-postman.collection#setup).

The Issues, RFIs, Forms, Reviews, Submittals, and Schedule provider classes currently delegate to an
injected canonical-record source; they do not implement their own wire fetches. Their future REST
implementations need a separate endpoint/scope review. [Current record providers](../src/lib/providers/autodesk/records.ts).

`APS_SCOPES` stays blank in the shipped template so copying it cannot opt a user into extract
creation or extra account access. The app requires a nonempty explicit list and rejects a token
grant differing from that list. Copy the reviewed example deliberately and re-authenticate after
changing the reviewed list. [OAuth configuration](../src/lib/auth/config.ts), [token grant validation](../src/lib/auth/token.ts).

## Opt in to the authentication check

In the original `main` checkout, set these values in `.env.local`, using your own app and approved
account. These settings cannot enable authentication on the anonymous branch:

```dotenv
DATA_MODE=autodesk
APP_ORIGIN=http://localhost:8080
APS_CLIENT_ID=<registered-client-id>
APS_CLIENT_SECRET=<server-only-client-secret>
APS_CALLBACK_URL=http://localhost:8080/api/aps/callback
APS_SCOPES="data:read data:create account:read"
ACC_ACCOUNT_ID=<bare-account-guid-without-b-prefix>
ACC_REGION=<US-or-EMEA-after-validation>
APS_SESSION_STORE=database
SESSION_SECRET=<base64-secret-generated-below>
```

Generate the session secret locally:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Run `npm run dev`, then visit [the login route](http://localhost:8080/api/aps/login) deliberately.
Approve the reviewed Autodesk consent request. A successful callback stores encrypted tokens on
the server and returns to the activation page. The app neither validates portfolio coverage nor
submits an extract on sign-in. Retained handlers: [login](../src/lib/auth/reference-routes/login.ts),
[callback](../src/lib/auth/reference-routes/callback.ts).

Local authentication can use PGlite in one process; production authentication requires shared
PostgreSQL. Follow [the original migration and DML credential procedure](reference-live-setup.md#why-there-is-no-database-to-install)
before using an external database. Keep `APS_DATA_CONNECTOR_DOWNLOAD_HOSTS` blank until the first
signed response's exact HTTPS host is reviewed. No seed is required for OAuth setup.

## One deliberate manual `ONE_TIME` extract

There is no ingestion command or extract button in this sample. Use a private API client to
validate the Autodesk API separately, following the [official tutorial](https://aps.autodesk.com/en/docs/acc/v1/tutorials/data-connector/)
and [official collection](https://github.com/autodesk-platform-services/aps-data-connector-postman.collection).
Use OAuth v2 Authorization Code/PKCE with the same reviewed scopes; register the API client's own
callback on its APS app; a separate Client ID also needs its own hub integration registration.
Never copy tokens from this app's encrypted session store into a browser
console, public request log, or repository. [Current OAuth PKCE guide](https://aps.autodesk.com/en/docs/oauth/v2/tutorials/get-3-legged-token-pkce/).

1. **Reserve one job deliberately.** Reconcile recent UI and API extractions with the administrator.
   Autodesk limits both the account and the individual user to **24 jobs in a rolling 24 hours**;
   UI jobs count too. Preserve headroom for other users and recovery. A timeout after POST may
   already have created a request: discover/reconcile it before retrying. The app's durable budget
   ledger does not wrap manual API-client calls. [Official quota explanation](https://aps.autodesk.com/blog/specific-limit-jobs-data-connector-api),
   [sample budget guard](../src/lib/providers/data-connector-budget-gate.ts).
2. **Choose one approved project first.** POST once to
   `https://developer.api.autodesk.com/data-connector/v1/accounts/{accountId}/requests` using a
   3-legged bearer token and `Content-Type: application/json`. Use the account's bare GUID and
   review the current [POST schema](https://aps.autodesk.com/en/docs/acc/v1/reference/http/data-connector-requests-POST/).
   Replace placeholders below; set `effectiveFrom` to a valid current or near-future UTC time:

   ```json
   {
     "description": "Risk Radar controlled onboarding validation",
     "isActive": true,
     "scheduleInterval": "ONE_TIME",
     "effectiveFrom": "<current-or-near-future-UTC-ISO-8601-time>",
     "sendEmail": false,
     "serviceGroups": ["admin"],
     "projectIdList": ["<approved-project-guid>"]
   }
   ```

   Start with `admin` to validate the request/job/file lifecycle. It cannot populate risk analytics.
   Add domain groups only in a separately reviewed follow-up extract after checking the
   [data map](autodesk-data-map.md). Omit `projectIdList` only for an explicitly authorized hub-wide
   request; do not silently fall back to all projects. [Provider request contract](../src/lib/providers/autodesk/data-connector.ts).
3. **Save the returned request ID.** Discover its job with
   `GET /data-connector/v1/accounts/{accountId}/requests/{requestId}/jobs?sort=desc&limit=1`, then
   poll `GET /data-connector/v1/accounts/{accountId}/jobs/{jobId}` with backoff. A request may take
   time to produce a job. Record actual `status` and `completionStatus`; confirm both indicate
   success before downloading. Unknown literals remain unaccepted by this sample's fail-safe
   state policy. [Official job workflow](https://github.com/autodesk-platform-services/aps-data-connector-postman.collection#notes),
   [provider state policy](../src/lib/providers/autodesk/data-connector.ts).
4. **Enumerate, then download.** Call
   `GET /data-connector/v1/accounts/{accountId}/jobs/{jobId}/data-listing`, select the listed ZIP by
   its returned filename, then request
   `GET /data-connector/v1/accounts/{accountId}/jobs/{jobId}/data/{fileName}`. Review the returned
   HTTPS hostname and any required headers before using the signed URL. Signed URLs are secrets;
   do not log or commit them. Start the download promptly and re-request an expired URL instead
   of creating another extract. The API exposes CSVs, an extract schema README, and an all-files
   ZIP; extracted data is downloadable for 30 days. [Official API overview](https://aps.autodesk.com/blog/bim-360-data-connector-api),
   [official file/download operations](https://github.com/autodesk-platform-services/aps-data-connector-postman.collection/blob/main/Data%20Connector.postman_collection.json).
5. **Inspect without declaring readiness.** In approved local storage, check ZIP/CSV sizes,
   account/project IDs, headers, expected tables, date ranges, and enum literals. Preserve the
   schema README and a redacted validation record. Approve only exact observed download hosts
   for `APS_DATA_CONNECTOR_DOWNLOAD_HOSTS`; no wildcard is accepted. The provider caps downloads
   at 128 MiB, so an oversized validation extract needs narrower scope rather than an unchecked
   bypass. [Download validation](../src/lib/providers/autodesk/data-connector.ts).

## Readiness acceptance

A downloaded ZIP and a successful OAuth callback are evidence for those steps only. Before live
analytics can be enabled, implement ZIP/CSV mapping, bounded ingestion, snapshot/diff persistence,
and authorization-scoped database queries; validate identity coverage, region, schemas, and job
state literals against the approved account. The original sample's `/api/readiness` remains
`503 activation-required` and its synthetic dashboard is withheld in Autodesk mode. This is not
the anonymous branch's readiness contract, which is documented in [Demo setup](setup.md#verification).
[Main readiness behavior](https://github.com/autodesk-platform-services/forma-risk-radar/blob/main/src/app/api/readiness/route.ts),
[architecture reference](architecture.md).
