import { describe, expect, it } from "vitest";

import {
  ProcedureModelSchema,
  SiteSnapshotSchema,
  UserStateSchema,
  hashCanonical,
  type ProcedureModel,
  type SiteSnapshot,
} from "../../src/contracts/index.js";
import { evaluatePolicies, planActions } from "../../src/engine/index.js";
import { validateEvidence } from "../../src/evidence/index.js";
import { auditSemanticQualifiers } from "../../src/extractor/index.js";
import { replayRecordedDtos } from "../../scripts/recorded-fixture-replay.js";
import { isJsonObject } from "../../scripts/recorded-fixture-sanitizer.js";
import {
  ExpectedOutcomesSchema,
  RecordedManifestSchema,
  readRecordedJson,
} from "./recorded-fixture-support.js";

const CHECKED_AT = "2026-10-18T00:00:00.000Z";

const manifest = RecordedManifestSchema.parse(readRecordedJson("manifest.json"));
const expected = ExpectedOutcomesSchema.parse(readRecordedJson("expected-outcomes.json"));

type ModelSource = (typeof expected.recordings)[string]["modelSource"];

function artifacts(
  fixture: string,
  source: ModelSource,
): Readonly<{ snapshot: SiteSnapshot; model: ProcedureModel }> {
  const recording: unknown = readRecordedJson(fixture);
  if (!isJsonObject(recording)) throw new TypeError(`${fixture} root is invalid.`);
  switch (source) {
    case "derived_replay":
      return replayRecordedDtos(recording);
    case "recorded_canonical_model":
      return {
        snapshot: SiteSnapshotSchema.parse(recording["sourceSnapshot"]),
        model: ProcedureModelSchema.parse(recording["canonicalModel"]),
      };
    case "recorded_outcome": {
      const outcome = recording["outcome"];
      if (!isJsonObject(outcome)) throw new TypeError(`${fixture} outcome is invalid.`);
      return {
        snapshot: SiteSnapshotSchema.parse(recording["snapshot"]),
        model: ProcedureModelSchema.parse(outcome["model"]),
      };
    }
  }
}

describe("recorded fixture expected outcomes", () => {
  it("covers every recording in the manifest", () => {
    expect(Object.keys(expected.recordings).sort())
      .toEqual(manifest.recordings.map((entry) => entry.id).sort());
  });

  it("uses derived replay only for recordings that produced no model", () => {
    for (const entry of manifest.recordings) {
      const usesReplay = expected.recordings[entry.id]?.modelSource === "derived_replay";
      expect(usesReplay, entry.id).toBe(entry.runStatus === "failed");
    }
  });

  for (const entry of manifest.recordings) {
    const outcome = expected.recordings[entry.id];
    if (outcome === undefined) continue;

    describe(entry.id, () => {
      const { snapshot, model } = artifacts(entry.fixture, outcome.modelSource);
      const audit = auditSemanticQualifiers(snapshot, model);
      const validation = validateEvidence(
        snapshot,
        model,
        { evidenceResultId: "evidence_expectedoutcome", checkedAt: CHECKED_AT },
        audit.findings,
      );

      it("matches the expected audit and evidence", () => {
        expect(audit.findings.map((finding) => `${finding.code}:${finding.ruleId}`).sort())
          .toEqual([...outcome.audit.findings].sort());
        expect(validation.ok).toBe(true);
        if (!validation.ok) return;
        expect(validation.evidence.status).toBe(outcome.evidence.status);
        expect(validation.evidence.validRuleIds).toHaveLength(outcome.evidence.validRuleCount);
        expect(validation.evidence.rejectedRuleIds).toEqual(outcome.evidence.rejectedRuleIds);
        if (outcome.goalActionIds !== undefined) {
          expect(model.goalActionIds).toEqual(outcome.goalActionIds);
        }
      });

      for (const scenario of outcome.scenarios) {
        it(`plans "${scenario.name}" as ${scenario.status}`, () => {
          expect(validation.ok).toBe(true);
          if (!validation.ok) return;
          const state = UserStateSchema.parse({
            schemaVersion: 1,
            revision: 1,
            facts: scenario.facts,
          });
          const evaluation = evaluatePolicies(model, validation.evidence, state);
          const plan = planActions(model, validation.evidence, evaluation, state, {
            planId: "plan_expectedoutcome",
            generatedAt: CHECKED_AT,
            userStateHash: hashCanonical(state),
          });
          expect(plan.status).toBe(scenario.status);
          expect(plan.reasonCodes).toEqual(scenario.reasonCodes);
          expect(plan.missingFacts).toEqual(scenario.missingFacts);
          expect(plan.steps.map((step) => step.procedureActionId)).toEqual(scenario.stepActionIds);
          expect(plan.steps.every((step) =>
            step.requiresUserConfirmation && step.autoExecutable === false)).toBe(true);
        });
      }
    });
  }
});
