import assert from "node:assert/strict";
import test from "node:test";
import { logAuthenticationFailure } from "../src/lib/auth/diagnostics";

test("authentication diagnostics report stage and safe classification without exception data", () => {
  const captured: unknown[][] = [];
  const original = console.error;
  console.error = (...values) => { captured.push(values); };
  try {
    const sensitive = "secret-token-cookie-code-postgres-password";
    for (const error of [new Error(sensitive), new TypeError(sensitive), new RangeError(sensitive), { message: sensitive, name: sensitive }, sensitive]) {
      logAuthenticationFailure("00000000-0000-4000-8000-000000000001", "callback.session-establishment", error);
    }
    assert.deepEqual(captured.map((entry) => (entry[1] as { errorType: string }).errorType), ["Error", "TypeError", "RangeError", "Unknown", "Unknown"]);
    assert.equal(JSON.stringify(captured).includes(sensitive), false);
    for (const entry of captured) {
      assert.deepEqual(Object.keys(entry[1] as object).sort(), ["correlationId", "errorType", "stage"]);
    }
  } finally {
    console.error = original;
  }
});
