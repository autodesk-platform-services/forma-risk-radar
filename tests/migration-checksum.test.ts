import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { applyMigrationPlan, verifyMigrationPlan } from "../src/lib/db/migration-plan";
import type { SqlExecutor, SqlResult, SqlValue } from "../src/lib/db/sql";

const baselineId = "0001_canonical_risk_model";
const baselineChecksum = "6da1355aee0f4969aee90813c5cb804797bc054b530beb94cff37048453f7f46";

async function readBaselineSchema(): Promise<string> {
  return readFile(path.join(process.cwd(), "src", "lib", "db", "schema.sql"), "utf8");
}

function executor(database: Pick<PGlite, "query" | "exec">): SqlExecutor {
  return {
    async query<Row extends Record<string, unknown>>(
      text: string,
      values: readonly SqlValue[] = [],
    ): Promise<SqlResult<Row>> {
      const result = await database.query<Row>(text, [...values] as unknown[]);
      return { rows: result.rows, rowCount: result.affectedRows ?? result.rows.length };
    },
    async exec(text: string): Promise<void> {
      await database.exec(text);
    },
  };
}

test("the checked-out baseline retains LF bytes and its immutable checksum", async () => {
  const schema = await readBaselineSchema();
  assert.doesNotMatch(schema, /\r/u, "schema.sql must stay LF even when core.autocrlf is true");
  assert.equal(createHash("sha256").update(schema).digest("hex"), baselineChecksum);
});

test("legacy CRLF baselines apply and verify with the canonical LF checksum", async () => {
  const database = new PGlite();
  try {
    const schema = await readBaselineSchema();
    const crlfSchema = schema.replace(/\n/g, "\r\n");
    const adapter = executor(database);
    const transaction = (work: (sql: SqlExecutor) => Promise<void>) =>
      database.transaction((transaction) => work(executor(transaction)));
    await applyMigrationPlan(adapter, transaction, crlfSchema);
    const stored = await database.query<{ checksum: string }>(
      "SELECT checksum FROM schema_migrations WHERE id = $1",
      [baselineId],
    );
    assert.equal(stored.rows[0]?.checksum, baselineChecksum);
    await verifyMigrationPlan(adapter, schema);
    await verifyMigrationPlan(adapter, crlfSchema);
    await applyMigrationPlan(adapter, transaction, schema);
    await applyMigrationPlan(adapter, transaction, crlfSchema);
  } finally {
    await database.close();
  }
});

test("baseline normalization still rejects SQL mutations and standalone carriage returns", async () => {
  const schema = await readBaselineSchema();
  const mutated = schema.replace("region text", "region integer");
  assert.notEqual(mutated, schema);
  const unused: SqlExecutor = {
    async query() { throw new Error("Rejected baselines must not query the database"); },
    async exec() { throw new Error("Rejected baselines must not execute SQL"); },
  };
  const unusedTransaction = async () => { throw new Error("Rejected baselines must not open a transaction"); };
  for (const changed of [mutated, mutated.replace(/\n/g, "\r\n"), schema + "\r"]) {
    await assert.rejects(
      applyMigrationPlan(unused, unusedTransaction, changed),
      /baseline schema changed/u,
    );
    await assert.rejects(verifyMigrationPlan(unused, changed), /baseline schema changed/u);
  }
});
