import { recordIdentityKey, type RecordIdentity, type RiskRecord } from "../canonical/types";
import { isoDateTimestamp } from "./due-date";

export interface RecordDataQualityWarning {
  readonly record: RecordIdentity;
  readonly code: "INVALID_DUE_DATE";
  readonly message: string;
}

/** Preserve the canonical identity so warnings cannot conflate equal source IDs. */
export function riskRecordDataQualityWarnings(records: readonly RiskRecord[]): readonly RecordDataQualityWarning[] {
  const warnings = new Map<string, RecordDataQualityWarning>();
  for (const record of records) {
    if (record.dueDate === null || isoDateTimestamp(record.dueDate) !== null) continue;
    const identity: RecordIdentity = { projectId: record.projectId, kind: record.kind, id: record.id };
    warnings.set(recordIdentityKey(identity), {
      record: identity,
      code: "INVALID_DUE_DATE",
      message: `Invalid dueDate on ${record.projectId} / ${record.kind} / ${record.id}; overdue status and duration are unknown until the source date is corrected.`,
    });
  }
  return [...warnings.values()];
}
