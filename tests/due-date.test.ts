import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { recordIdentityKey, type RiskRecord } from "../src/lib/canonical/types";
import { generateDemoDataset } from "../src/lib/demo/generator";
import { buildPortfolioIndicators, isCriticalOverdueIndicatorRecord } from "../src/lib/demo/portfolio-indicators";
import { actionabilityIndex, calculateAttentionItem } from "../src/lib/risk/analytics";
import { riskRecordDataQualityWarnings } from "../src/lib/risk/data-quality";
import { assessDueDate } from "../src/lib/risk/due-date";
import { formatDate } from "../src/components/risk-ui";

test("date-only due dates remain due through the entire UTC calendar day", () => {
  for (const asOf of ["2026-10-27T00:00:00Z", "2026-10-27T12:00:00Z", "2026-10-27T23:59:59.999Z"]) {
    assert.deepEqual(assessDueDate("2026-10-27", asOf), { state: "scheduled", overdueDays: 0 });
  }
  assert.deepEqual(assessDueDate("2026-10-27", "2026-10-28T00:00:00Z"), { state: "overdue", overdueDays: 1 });
  assert.deepEqual(assessDueDate("2026-10-27", "2026-11-03T00:00:00Z"), { state: "overdue", overdueDays: 7 });
});

test("calendar-day comparisons honor the asOf offset or an explicit project timezone", () => {
  assert.equal(assessDueDate("2026-10-27", "2026-10-27T23:30:00-07:00").state, "scheduled");
  assert.deepEqual(assessDueDate("2026-10-27", "2026-10-28T00:30:00+14:00"), { state: "overdue", overdueDays: 1 });
  assert.equal(assessDueDate("2026-10-27", "2026-10-28T06:30:00Z", "America/Los_Angeles").state, "scheduled");
  assert.deepEqual(assessDueDate("2026-10-27", "2026-10-28T07:00:00Z", "America/Los_Angeles"), { state: "overdue", overdueDays: 1 });
  // Crossing the spring clock change still counts one calendar day.
  assert.deepEqual(assessDueDate("2026-03-08", "2026-03-09T07:00:00Z", "America/Los_Angeles"), { state: "overdue", overdueDays: 1 });
});

test("timestamp due dates retain instant deadlines and offset-free values use UTC", () => {
  assert.equal(assessDueDate("2026-10-27T23:00:00-07:00", "2026-10-28T05:59:59Z").state, "scheduled");
  assert.equal(assessDueDate("2026-10-27T23:00:00-07:00", "2026-10-28T06:00:00Z").state, "scheduled");
  assert.deepEqual(assessDueDate("2026-10-27T23:00:00-07:00", "2026-10-29T06:00:00Z"), { state: "overdue", overdueDays: 1 });
  assert.deepEqual(assessDueDate("2026-10-27T12:00:00", "2026-10-28T12:00:00"), { state: "overdue", overdueDays: 1 });
});

test("due dates do not depend on the server operating system timezone", () => {
  const script = `import { assessDueDate } from "./src/lib/risk/due-date.ts";
    process.stdout.write(JSON.stringify([
      assessDueDate("2026-10-27", "2026-10-27T23:30:00-07:00"),
      assessDueDate("2026-10-27T12:00:00", "2026-10-28T12:00:00")
    ]));`;
  const outputs = ["UTC", "Pacific/Honolulu", "Asia/Tokyo"].map((timeZone) => {
    const result = spawnSync(process.execPath, ["--import", "tsx", "--input-type=module", "-e", script], { cwd: process.cwd(), env: { ...process.env, TZ: timeZone }, encoding: "utf8", timeout: 10_000 });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  });
  assert.deepEqual(outputs, Array.from({ length: 3 }, () => [{ state: "scheduled", overdueDays: 0 }, { state: "overdue", overdueDays: 1 }]));
});

test("malformed and impossible due dates remain distinct from missing dates", () => {
  const asOf = "2026-10-28T12:00:00Z";
  for (const dueDate of ["", "not a date", "2026-02-30", "2026-02-30T12:00:00Z", "2026-10-27T24:00:00Z", "2026-13-01", "10/27/2026"]) {
    assert.deepEqual(assessDueDate(dueDate, asOf), { state: "invalid", overdueDays: null }, dueDate);
  }
  assert.deepEqual(assessDueDate(null, asOf), { state: "missing", overdueDays: null });
  assert.equal(assessDueDate("2024-02-29", asOf).state, "overdue");
  assert.throws(() => assessDueDate("2026-10-27", "not a date"), RangeError);
  assert.throws(() => assessDueDate("2026-10-27", "2026-02-30T12:00:00Z"), RangeError);
  assert.equal(formatDate("not a date"), "Invalid source date");
  assert.equal(formatDate("2026-02-30"), "Invalid source date");
  assert.equal(formatDate("2026-10-27"), "Oct 27, 2026");
});

test("attention and portfolio evidence share calendar-day overdue semantics and duration", () => {
  const data = generateDemoDataset();
  const baseline = data.records.find((record) => record.kind === "issue")!;
  const record: RiskRecord = { ...baseline, open: true, constructionIqRisk: "high", dueDate: "2026-10-27" };
  for (const asOf of ["2026-10-27T12:00:00Z", "2026-10-27T23:30:00-07:00", "2026-10-28T00:00:00Z", "2026-11-03T00:00:00Z"]) {
    const dueDate = assessDueDate(record.dueDate, asOf);
    const attention = calculateAttentionItem(record, { projectName: "Test", asOf, projectMomentum: null });
    assert.equal(attention.reasons.some((reason) => reason.code === "OVERDUE"), dueDate.state === "overdue");
    assert.equal(isCriticalOverdueIndicatorRecord(record, asOf), dueDate.state === "overdue");
    const overdueIndicator = buildPortfolioIndicators({ data: { ...data, asOf }, records: [record], projects: data.projects, companySignals: [], recordScopeActive: true }).find((indicator) => indicator.id === "scoped:indicator:overdue")!;
    assert.equal(overdueIndicator.value, dueDate.state === "overdue" ? 1 : 0);
    assert.equal(overdueIndicator.evidence.length, dueDate.state === "overdue" ? 1 : 0);
    if (dueDate.state === "overdue") assert.match(attention.reasons.find((reason) => reason.code === "OVERDUE")!.detail, new RegExp(`${dueDate.overdueDays} days ago`));
    assert.equal(attention.reasons.find((reason) => reason.code === "OVERDUE_AGE")?.points ?? 0, Math.floor((dueDate.overdueDays ?? 0) / 7));
  }
});

test("invalid due dates produce identity-scoped data-quality warnings and no invented overdue evidence", () => {
  const data = generateDemoDataset();
  const baseline = data.records.find((record) => record.kind === "issue")!;
  const record: RiskRecord = { ...baseline, id: "shared-id", dueDate: "2026-02-30", open: true, assigneeId: "owner", assigneeType: "user", constructionIqRisk: "high", createdAt: "2026-10-27T12:00:00Z", updatedAt: "2026-10-27T12:00:00Z" };
  const other: RiskRecord = { ...record, projectId: "other-project", kind: "rfi" };
  const asOf = "2026-10-28T12:00:00Z";
  const warnings = riskRecordDataQualityWarnings([record, record, other, { ...record, dueDate: null }]);
  assert.equal(warnings.length, 2);
  assert.deepEqual(warnings.map((warning) => recordIdentityKey(warning.record)), [recordIdentityKey(record), recordIdentityKey(other)]);
  assert.ok(warnings.every((warning) => warning.code === "INVALID_DUE_DATE" && warning.message.includes("overdue status and duration are unknown")));
  const attention = calculateAttentionItem(record, { projectName: "Test", asOf, projectMomentum: null });
  assert.equal(attention.reasons.find((reason) => reason.code === "INVALID_DUE_DATE")?.points, 0);
  assert.equal(attention.reasons.some((reason) => reason.code === "OVERDUE" || reason.code === "OVERDUE_AGE"), false);
  assert.equal(isCriticalOverdueIndicatorRecord(record, asOf), false);
  assert.equal(actionabilityIndex([record], asOf), 30);
});
