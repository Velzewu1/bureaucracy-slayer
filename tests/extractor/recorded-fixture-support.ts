import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import { z } from "zod";

export const RECORDED_FIXTURE_ROOT = "tests/fixtures/recorded";

/** Committed paid recordings. A missing file fails the test that reads it. */
export const RECORDED_FIXTURES = {
  a1PrerequisiteRepair: `${RECORDED_FIXTURE_ROOT}/paid/a1-prerequisite-repair.json`,
  a2Recovery: `${RECORDED_FIXTURE_ROOT}/paid/a2-recovery.json`,
  a3Unauthorized: `${RECORDED_FIXTURE_ROOT}/paid/a3-unauthorized.json`,
  a3InformationRerun: `${RECORDED_FIXTURE_ROOT}/paid/a3-information-rerun.failed.json`,
  a1E2e: `${RECORDED_FIXTURE_ROOT}/paid/a1-e2e.failed.json`,
  legacyGoalSonnet: `${RECORDED_FIXTURE_ROOT}/paid/legacy-goal-sonnet.json`,
} as const;

const TransformationSchema = z
  .object({
    action: z.literal("removed"),
    field: z.string().min(1),
    reason: z.string().min(1),
  })
  .strict();

const RecordingEntrySchema = z
  .object({
    id: z.string().min(1),
    goalId: z.enum(["A1", "A2", "A3", "legacy"]),
    fixture: z.string().regex(/^paid\//u),
    category: z.literal("paid_recording"),
    realPaidCall: z.literal(true),
    runStatus: z.enum(["succeeded", "failed"]),
    sourceArtifact: z.string().min(1),
    sourceLocation: z.string().min(1),
    sourceSha256: z.string().regex(/^[a-f0-9]{64}$/u),
    sanitizedSha256: z.string().regex(/^[a-f0-9]{64}$/u),
    model: z.string().min(1),
    claudeRequests: z.number().int().positive(),
    recordedOutcome: z.string().min(1),
    estimatedCostUsd: z.number().nullable(),
    pipeline: z
      .object({
        commit: z.string().regex(/^[a-f0-9]{40}$/u),
        provenance: z.literal("inferred"),
        basis: z.string().min(1),
      })
      .strict(),
    snapshot: z
      .object({ id: z.string().min(1), contentHash: z.string().min(1), rootUrl: z.string().min(1) })
      .strict(),
    contentClasses: z
      .object({
        modelOutput: z.string().min(1),
        deterministicAtRunTime: z.string().min(1),
        absent: z.string().min(1),
      })
      .strict(),
    transformations: z.array(TransformationSchema).min(1),
    preservedContentSha256: z.record(z.string(), z.string().regex(/^[a-f0-9]{64}$/u)),
  })
  .strict();

const DerivedEntrySchema = z
  .object({
    id: z.string().min(1),
    artifact: z.string().regex(/^derived\//u),
    category: z.literal("derived_offline_replay"),
    paidModelOutput: z.literal(false),
    derivedFrom: z.string().min(1),
    pipeline: z
      .object({ commit: z.string().regex(/^[a-f0-9]{40}$/u), provenance: z.literal("recorded") })
      .strict(),
    sha256: z.string().regex(/^[a-f0-9]{64}$/u),
  })
  .strict();

export const RecordedManifestSchema = z
  .object({
    schemaVersion: z.literal(1),
    sanitizer: z
      .object({ tool: z.string().min(1), rules: z.string().min(1), version: z.number().int().positive() })
      .strict(),
    recordings: z.array(RecordingEntrySchema).min(1),
    derived: z.array(DerivedEntrySchema),
  })
  .strict();

const ScenarioSchema = z
  .object({
    name: z.string().min(1),
    facts: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
    status: z.enum(["ready", "needs_information", "blocked", "review_required", "stale"]),
    reasonCodes: z.array(z.string().min(1)).min(1),
    missingFacts: z.array(z.string().min(1)),
    stepActionIds: z.array(z.string().min(1)),
  })
  .strict();

const ExpectedRecordingSchema = z
  .object({
    modelSource: z.enum(["recorded_outcome", "recorded_canonical_model", "derived_replay"]),
    audit: z.object({ findings: z.array(z.string().min(1)) }).strict(),
    evidence: z
      .object({
        status: z.enum(["valid", "degraded", "invalid"]),
        validRuleCount: z.number().int().nonnegative(),
        rejectedRuleIds: z.array(z.string().min(1)),
      })
      .strict(),
    goalActionIds: z.array(z.string().min(1)).optional(),
    scenarios: z.array(ScenarioSchema).min(1),
  })
  .strict();

export const ExpectedOutcomesSchema = z
  .object({
    schemaVersion: z.literal(1),
    reviewPolicy: z.string().min(1),
    baselineCommit: z.string().regex(/^[a-f0-9]{40}$/u),
    recordings: z.record(z.string(), ExpectedRecordingSchema),
  })
  .strict();

export function readRecordedJson(relativePath: string): unknown {
  return JSON.parse(readFileSync(join(RECORDED_FIXTURE_ROOT, relativePath), "utf8"));
}

export function listFiles(directory: string): readonly string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });
}
