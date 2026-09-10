import { Suspense } from "react";
import { connection } from "next/server";
import { DashboardApp } from "@/components/dashboard-app";
import { getDemoDataset } from "@/lib/demo/generator";
import { resolveDataMode } from "@/lib/providers";
import Loading from "./loading";

export default async function Home() {
  // Nonce-based CSP requires per-request rendering so Next can attach the
  // request nonce to its framework bootstrap scripts.
  await connection();
  if (resolveDataMode() === "autodesk") return <AutodeskActivationGate />;
  const data = getDemoDataset();
  return (
    <Suspense fallback={<Loading />}>
      <DashboardApp data={data} />
    </Suspense>
  );
}

function AutodeskActivationGate() {
  return (
    <main className="activation-gate">
      <section className="activation-gate__brand" aria-label="Forma Risk Radar">
        <span className="brand__mark" aria-hidden="true" />
        <span><strong>FORMA</strong><small>RISK RADAR</small></span>
      </section>
      <section className="activation-gate__content">
        <span className="activation-gate__mode">AUTODESK MODE · DATA WITHHELD</span>
        <p className="eyebrow">SAFE ACTIVATION BOUNDARY</p>
        <h1>Live ingestion is not activated yet.</h1>
        <p className="activation-gate__lead">The read-only APS provider and encrypted OAuth session foundation are installed, but the canonical extract ingestion and live query path are not complete. Synthetic data is never substituted when <code>DATA_MODE=autodesk</code>.</p>
        <ol>
          <li><span>01</span><div><strong>Rotate and configure the APS credential</strong><p>Use a newly issued secret, an explicit reviewed scope list, and the registered callback origin.</p></div></li>
          <li><span>02</span><div><strong>Validate the account boundary</strong><p>Confirm the bare account GUID, region, accessible production projects, and session-store encryption key.</p></div></li>
          <li><span>03</span><div><strong>Approve the first bounded extract</strong><p>The planned admin + iq + issues + rfis one-time job consumes one of the hub’s 24 rolling daily slots and is never submitted automatically.</p></div></li>
          <li><span>04</span><div><strong>Complete ingestion acceptance</strong><p>Verify runtime columns, unknown enums, forward-fill behavior, provenance, and snapshot idempotency before live records can render.</p></div></li>
        </ol>
        <div className="activation-gate__foot"><a href="/api/readiness">Check activation readiness</a><span>No Autodesk project record has been requested by this page.</span></div>
      </section>
    </main>
  );
}
