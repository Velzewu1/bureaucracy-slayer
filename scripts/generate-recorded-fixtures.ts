import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  DERIVED_ARTIFACT_KIND,
  DERIVED_CHECKED_AT,
  DERIVED_EVIDENCE_ID,
  replayRecordedDtos,
} from "./recorded-fixture-replay.js";
import {
  SANITIZER_VERSION,
  findForbiddenContent,
  isJsonObject,
  preservedContentHashes,
  sanitizeRecording,
  serializeFixture,
  sha256,
  type JsonObject,
  type RecordingLayout,
} from "./recorded-fixture-sanitizer.js";

/**
 * Generates committed recorded fixtures from local paid recordings.
 *
 * Originals are opened for reading only. Output is confined to
 * tests/fixtures/recorded, and an existing file with different content stops
 * the run: recorded fixtures are immutable. `--check` compares without writing.
 * This tool makes no network call and needs no credentials.
 */
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FIXTURE_ROOT = "tests/fixtures/recorded";

/** Pipeline source for derived replays. Update only by deliberately regenerating them. */
const DERIVED_PIPELINE_COMMIT = "f0bd37c0c9c61e4aa15a0733f2a2af0cfdce4133";

type RecordingSource = Readonly<{
  id: string;
  goalId: "A1" | "A2" | "A3" | "legacy";
  fixture: string;
  layout: RecordingLayout;
  /** Repository-relative path, or a relative path into a sibling worktree. */
  sourcePath: string;
  sourceArtifact: string;
  sourceLocation: string;
  runStatus: "succeeded" | "failed";
  pipelineCommit: string;
  derivedReplay?: string;
}>;

const INFERENCE_BASIS =
  "The recording stores no commit. This is the latest commit whose time precedes the recording. " +
  "The run may have included uncommitted changes.";

const WORKING_TREE = "untracked file in this working tree";

export const RECORDING_SOURCES: readonly RecordingSource[] = [
  {
    id: "a1-prerequisite-repair",
    goalId: "A1",
    fixture: "paid/a1-prerequisite-repair.json",
    layout: "harness_record",
    sourcePath: "artifacts/live-a1-prerequisite-repair-2026-10-18T09-29-07-709Z.json",
    sourceArtifact: "live-a1-prerequisite-repair-2026-10-18T09-29-07-709Z.json",
    sourceLocation: WORKING_TREE,
    runStatus: "succeeded",
    pipelineCommit: "e6fc17e689b0d557a79ec72c9912c418fefaeb44",
  },
  {
    id: "a2-recovery",
    goalId: "A2",
    fixture: "paid/a2-recovery.json",
    layout: "harness_record",
    sourcePath: "artifacts/live-a2-recovery-2026-10-18T09-36-55-015Z.json",
    sourceArtifact: "live-a2-recovery-2026-10-18T09-36-55-015Z.json",
    sourceLocation: WORKING_TREE,
    runStatus: "succeeded",
    pipelineCommit: "e6fc17e689b0d557a79ec72c9912c418fefaeb44",
  },
  {
    id: "a3-unauthorized",
    goalId: "A3",
    fixture: "paid/a3-unauthorized.json",
    layout: "harness_record",
    sourcePath: "artifacts/live-a3-unauthorized-2026-10-18T09-46-05-378Z.json",
    sourceArtifact: "live-a3-unauthorized-2026-10-18T09-46-05-378Z.json",
    sourceLocation: WORKING_TREE,
    runStatus: "succeeded",
    pipelineCommit: "e6fc17e689b0d557a79ec72c9912c418fefaeb44",
  },
  {
    id: "a3-information-rerun",
    goalId: "A3",
    fixture: "paid/a3-information-rerun.failed.json",
    layout: "harness_record",
    sourcePath: "artifacts/live-a3-information-rerun-2026-10-18T10-13-12-569Z.json",
    sourceArtifact: "live-a3-information-rerun-2026-10-18T10-13-12-569Z.json",
    sourceLocation: WORKING_TREE,
    runStatus: "failed",
    pipelineCommit: "90e78f923cc8b4e442c875cb0ed79acf762aec60",
    derivedReplay: "derived/a3-information-rerun.replay.json",
  },
  {
    id: "a1-e2e",
    goalId: "A1",
    fixture: "paid/a1-e2e.failed.json",
    layout: "harness_record",
    sourcePath: "artifacts/live-e2e-A1-2026-10-18T08-46-30-180Z.json",
    sourceArtifact: "live-e2e-A1-2026-10-18T08-46-30-180Z.json",
    sourceLocation: WORKING_TREE,
    runStatus: "failed",
    pipelineCommit: "171cd2981c5f7a078e1706d921d8ee5ccadb8a5c",
    derivedReplay: "derived/a1-e2e.replay.json",
  },
  {
    id: "legacy-goal-sonnet",
    goalId: "legacy",
    fixture: "paid/legacy-goal-sonnet.json",
    layout: "live_extraction_recording",
    sourcePath: "../slayer-recorded-sonnet/artifacts/live-extraction-sonnet-20261017-133558.json",
    sourceArtifact: "live-extraction-sonnet-20261017-133558.json",
    sourceLocation: "untracked file in the slayer-recorded-sonnet worktree (branch feat/recorded-sonnet)",
    runStatus: "succeeded",
    pipelineCommit: "f937e14b356c3b62e18cf0f30d4eda218c61f5a4",
  },
];

function asObject(value: unknown, label: string): JsonObject {
  if (!isJsonObject(value)) throw new TypeError(`${label} must be an object.`);
  return value;
}

function runSummary(source: RecordingSource, sanitized: JsonObject): JsonObject {
  if (source.layout === "live_extraction_recording") {
    const configuration = asObject(sanitized["configuration"], "configuration");
    const summary = asObject(sanitized["pipelineSummary"], "pipelineSummary");
    return {
      model: configuration["model"],
      claudeRequests: summary["actualClaudeCalls"],
      recordedOutcome: sanitized["outcome"],
      estimatedCostUsd: null,
    };
  }
  const configuration = asObject(sanitized["requestConfiguration"], "requestConfiguration");
  const outcome = asObject(sanitized["outcome"], "outcome");
  const calls = sanitized["calls"];
  return {
    model: configuration["model"],
    claudeRequests: Array.isArray(calls) ? calls.length : null,
    recordedOutcome: outcome["ok"] === true ? outcome["status"] : outcome["code"],
    estimatedCostUsd: sanitized["estimatedCostUsd"] ?? null,
  };
}

function snapshotIdentity(source: RecordingSource, sanitized: JsonObject): JsonObject {
  const key = source.layout === "harness_record" ? "snapshot" : "sourceSnapshot";
  const snapshot = asObject(sanitized[key], key);
  return { id: snapshot["id"], contentHash: snapshot["contentHash"], rootUrl: snapshot["rootUrl"] };
}

function contentClasses(source: RecordingSource): JsonObject {
  const modelOutput = source.layout === "harness_record"
    ? "policy_dto and procedure_mapping_dto debug events"
    : "stage1Dto and stage2Dto";
  return {
    modelOutput,
    deterministicAtRunTime:
      source.runStatus === "failed"
        ? "snapshot, source selection, compact DTO, and the recorded conversion failure"
        : "snapshot, source selection, compact DTO, canonical model, audit, and evidence",
    absent:
      source.runStatus === "failed"
        ? "canonical model, audit, and evidence result. The paid run produced none, and none were added"
        : "none",
  };
}

type Generated = Readonly<{ path: string; content: string }>;

function generate(): readonly Generated[] {
  const generated: Generated[] = [];
  const recordings: JsonObject[] = [];
  const derived: JsonObject[] = [];

  for (const source of RECORDING_SOURCES) {
    const originalBytes = readFileSync(resolve(ROOT, source.sourcePath));
    const original: unknown = JSON.parse(originalBytes.toString("utf8"));
    const { sanitized, transformations } = sanitizeRecording(source.layout, original);

    const forbidden = findForbiddenContent(sanitized);
    if (forbidden.length > 0) {
      throw new TypeError(`${source.id} contains forbidden content: ${forbidden.join("; ")}`);
    }
    const preserved = preservedContentHashes(source.layout, sanitized);
    const originalPreserved = preservedContentHashes(source.layout, asObject(original, "original"));
    if (JSON.stringify(preserved) !== JSON.stringify(originalPreserved)) {
      throw new TypeError(`${source.id} changed a field that must be preserved.`);
    }

    const content = serializeFixture(sanitized);
    generated.push({ path: source.fixture, content });
    recordings.push({
      id: source.id,
      goalId: source.goalId,
      fixture: source.fixture,
      category: "paid_recording",
      realPaidCall: true,
      runStatus: source.runStatus,
      sourceArtifact: source.sourceArtifact,
      sourceLocation: source.sourceLocation,
      sourceSha256: sha256(originalBytes),
      sanitizedSha256: sha256(content),
      ...runSummary(source, sanitized),
      pipeline: {
        commit: source.pipelineCommit,
        provenance: "inferred",
        basis: INFERENCE_BASIS,
      },
      snapshot: snapshotIdentity(source, sanitized),
      contentClasses: contentClasses(source),
      transformations,
      preservedContentSha256: preserved,
    });

    if (source.derivedReplay !== undefined) {
      const replay = replayRecordedDtos(sanitized);
      const artifact = {
        artifactKind: DERIVED_ARTIFACT_KIND,
        paidModelOutput: false,
        derivedFrom: { fixture: source.fixture, sanitizedSha256: sha256(content) },
        pipelineCommit: DERIVED_PIPELINE_COMMIT,
        evidenceContext: { evidenceResultId: DERIVED_EVIDENCE_ID, checkedAt: DERIVED_CHECKED_AT },
        canonicalModel: replay.model,
        normalizations: replay.normalizations,
        semanticAudit: replay.semanticAudit,
        evidence: replay.evidence,
      };
      const derivedContent = serializeFixture(artifact);
      generated.push({ path: source.derivedReplay, content: derivedContent });
      derived.push({
        id: `${source.id}-replay`,
        artifact: source.derivedReplay,
        category: DERIVED_ARTIFACT_KIND,
        paidModelOutput: false,
        derivedFrom: source.id,
        pipeline: { commit: DERIVED_PIPELINE_COMMIT, provenance: "recorded" },
        sha256: sha256(derivedContent),
      });
    }
  }

  generated.push({
    path: "manifest.json",
    content: serializeFixture({
      schemaVersion: 1,
      sanitizer: {
        tool: "scripts/generate-recorded-fixtures.ts",
        rules: "scripts/recorded-fixture-sanitizer.ts",
        version: SANITIZER_VERSION,
      },
      recordings,
      derived,
    }),
  });
  return generated;
}

function differingFiles(files: readonly Generated[]): readonly string[] {
  return files
    .filter(({ path, content }) => {
      const target = join(ROOT, FIXTURE_ROOT, path);
      return existsSync(target) && readFileSync(target, "utf8") !== content;
    })
    .map(({ path }) => path);
}

export function main(argv: readonly string[]): void {
  const checkOnly = argv.includes("--check");
  const files = generate();
  const differing = differingFiles(files);
  if (differing.length > 0) {
    throw new Error(`Recorded fixtures are immutable. These differ: ${differing.join(", ")}`);
  }
  const missing = files.filter(({ path }) => !existsSync(join(ROOT, FIXTURE_ROOT, path)));
  if (checkOnly) {
    if (missing.length > 0) {
      throw new Error(`Missing fixtures: ${missing.map(({ path }) => path).join(", ")}`);
    }
    process.stdout.write(`All ${files.length} recorded fixture files match their sources.\n`);
    return;
  }
  for (const { path, content } of missing) {
    const target = join(ROOT, FIXTURE_ROOT, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content, { encoding: "utf8", flag: "wx" });
  }
  process.stdout.write(`Wrote ${missing.length} of ${files.length} recorded fixture files.\n`);
}

const entryPath = process.argv[1];
if (entryPath !== undefined && import.meta.url === pathToFileURL(entryPath).href) {
  main(process.argv.slice(2));
}
