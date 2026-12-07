import {
  SiteSnapshotSchema,
  type ProcedureModel,
  type SiteSnapshot,
} from "../src/contracts/index.js";
import { validateEvidence } from "../src/evidence/index.js";
import {
  analyzePolicyExtraction,
  auditSemanticQualifiers,
  replayStagedExtraction,
  validateFocusedSourceCatalogBindings,
  validateProcedureMapping,
} from "../src/extractor/index.js";

/**
 * Deterministic offline replay of a paid recording's saved DTOs. The result is
 * derived data: it is produced by this code, not by the paid call, and it is
 * stored apart from the recording so that the two can never be confused.
 */
export const DERIVED_ARTIFACT_KIND = "derived_offline_replay";
export const DERIVED_EVIDENCE_ID = "evidence_derivedreplay01";
export const DERIVED_CHECKED_AT = "2026-10-18T00:00:00.000Z";

type JsonObject = Readonly<Record<string, unknown>>;

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function latestEvent(recording: JsonObject, kind: string): JsonObject {
  const events = recording["debugEvents"];
  if (!Array.isArray(events)) throw new TypeError("The recording has no debug events.");
  const event: unknown = [...events]
    .reverse()
    .find((candidate: unknown) => isObject(candidate) && candidate["kind"] === kind);
  if (!isObject(event)) throw new TypeError(`The recording has no ${kind} event.`);
  return event;
}

export type DerivedReplay = Readonly<{
  snapshot: SiteSnapshot;
  model: ProcedureModel;
  normalizations: readonly unknown[];
  semanticAudit: ReturnType<typeof auditSemanticQualifiers>;
  evidence: Extract<ReturnType<typeof validateEvidence>, { ok: true }>["evidence"];
}>;

export function replayRecordedDtos(recording: unknown): DerivedReplay {
  if (!isObject(recording)) throw new TypeError("The recording root must be an object.");
  const snapshot = SiteSnapshotSchema.parse(recording["snapshot"]);
  const catalog = validateFocusedSourceCatalogBindings(
    snapshot,
    latestEvent(recording, "source_selection")["selection"],
  );
  if (!catalog.ok) throw new TypeError("The saved catalog failed replay validation.");
  const policy = analyzePolicyExtraction(
    latestEvent(recording, "policy_dto")["policyDto"],
    catalog.value,
  );
  if (!policy.ok) throw new TypeError("The saved Stage 1 DTO failed replay validation.");
  const mapping = validateProcedureMapping(
    latestEvent(recording, "procedure_mapping_dto")["procedureMappingDto"],
    policy.value,
    catalog.value,
  );
  if (!mapping.ok) throw new TypeError("The saved Stage 2 DTO failed replay validation.");
  const conversion = replayStagedExtraction(policy.value, mapping.value, snapshot, catalog.value);
  if (!conversion.ok) throw new TypeError("The saved DTOs failed replay conversion.");

  const semanticAudit = auditSemanticQualifiers(snapshot, conversion.model);
  const validation = validateEvidence(
    snapshot,
    conversion.model,
    { evidenceResultId: DERIVED_EVIDENCE_ID, checkedAt: DERIVED_CHECKED_AT },
    semanticAudit.findings,
  );
  if (!validation.ok) throw new TypeError("The replayed model failed evidence validation.");
  return {
    snapshot,
    model: conversion.model,
    normalizations: conversion.normalizations,
    semanticAudit,
    evidence: validation.evidence,
  };
}
