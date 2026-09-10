import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { resolveDataMode } from "@/lib/providers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  try {
    const mode = resolveDataMode();
    const sql = await getSql();
    await sql.query("SELECT 1 AS ready");
    if (mode === "autodesk") {
      return NextResponse.json(
        {
          status: "activation-required",
          check: "readiness",
          mode,
          database: "ready",
          liveData: "withheld",
        },
        { status: 503, headers: { "cache-control": "no-store" } },
      );
    }
    return NextResponse.json(
      {
        status: "ready",
        check: "readiness",
        mode,
        database: "ready",
        liveData: "synthetic-demo",
      },
      { headers: { "cache-control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { status: "unavailable", check: "readiness" },
      { status: 503, headers: { "cache-control": "no-store" } },
    );
  }
}
