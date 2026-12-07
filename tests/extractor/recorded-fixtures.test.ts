import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { SiteSnapshotSchema } from "../../src/contracts/index.js";
import {
  DERIVED_ARTIFACT_KIND,
  replayRecordedDtos,
} from "../../scripts/recorded-fixture-replay.js";
import {
  findForbiddenContent,
  isJsonObject,
  preservedContentHashes,
  sanitizeRecording,
  serializeFixture,
  sha256,
  type RecordingLayout,
} from "../../scripts/recorded-fixture-sanitizer.js";
import {
  RECORDED_FIXTURE_ROOT,
  RecordedManifestSchema,
  listFiles,
  readRecordedJson,
} from "./recorded-fixture-support.js";

const manifest = RecordedManifestSchema.parse(readRecordedJson("manifest.json"));

function fixtureBytes(relativePath: string): Buffer {
  return readFileSync(join(RECORDED_FIXTURE_ROOT, relativePath));
}

function layoutOf(id: string): RecordingLayout {
  return id === "legacy-goal-sonnet" ? "live_extraction_recording" : "harness_record";
}

function normalized(path: string): string {
  return path.replaceAll("\\", "/");
}

describe("recorded fixture manifest", () => {
  it("lists every required recording exactly once", () => {
    expect(manifest.recordings.map((entry) => entry.id).sort()).toEqual([
      "a1-e2e",
      "a1-prerequisite-repair",
      "a2-recovery",
      "a3-information-rerun",
      "a3-unauthorized",
      "legacy-goal-sonnet",
    ]);
  });

  it("matches the committed bytes of every recording and derived artifact", () => {
    for (const entry of manifest.recordings) {
      expect(sha256(fixtureBytes(entry.fixture)), entry.id).toBe(entry.sanitizedSha256);
    }
    for (const entry of manifest.derived) {
      expect(sha256(fixtureBytes(entry.artifact)), entry.id).toBe(entry.sha256);
    }
  });

  it("accounts for every file in the paid and derived directories", () => {
    const listed = [
      ...manifest.recordings.map((entry) => `${RECORDED_FIXTURE_ROOT}/${entry.fixture}`),
      ...manifest.derived.map((entry) => `${RECORDED_FIXTURE_ROOT}/${entry.artifact}`),
    ].sort();
    const found = [
      ...listFiles(`${RECORDED_FIXTURE_ROOT}/paid`),
      ...listFiles(`${RECORDED_FIXTURE_ROOT}/derived`),
    ]
      .map(normalized)
      .sort();
    expect(found).toEqual(listed);
  });

  it("marks commit provenance as inferred for every paid recording", () => {
    expect(manifest.recordings.every((entry) => entry.pipeline.provenance === "inferred")).toBe(true);
  });

  it("keeps the preserved content of every recording unchanged", () => {
    for (const entry of manifest.recordings) {
      const value: unknown = readRecordedJson(entry.fixture);
      if (!isJsonObject(value)) throw new TypeError(`${entry.id} root is invalid.`);
      expect(preservedContentHashes(layoutOf(entry.id), value), entry.id)
        .toEqual(entry.preservedContentSha256);
    }
  });

  it("keeps complete, hash-bound snapshots", () => {
    for (const entry of manifest.recordings) {
      const value: unknown = readRecordedJson(entry.fixture);
      if (!isJsonObject(value)) throw new TypeError(`${entry.id} root is invalid.`);
      const snapshot = SiteSnapshotSchema.parse(
        value[layoutOf(entry.id) === "harness_record" ? "snapshot" : "sourceSnapshot"],
      );
      expect(snapshot.id, entry.id).toBe(entry.snapshot.id);
      expect(snapshot.contentHash, entry.id).toBe(entry.snapshot.contentHash);
      expect(snapshot.pages, entry.id).toHaveLength(9);
    }
  });
});

describe("recorded fixture separation", () => {
  it("keeps failed paid recordings as failures", () => {
    const failed = manifest.recordings.filter((entry) => entry.runStatus === "failed");
    expect(failed.map((entry) => entry.id).sort()).toEqual(["a1-e2e", "a3-information-rerun"]);
    for (const entry of failed) {
      const value: unknown = readRecordedJson(entry.fixture);
      if (!isJsonObject(value) || !isJsonObject(value["outcome"])) {
        throw new TypeError(`${entry.id} outcome is invalid.`);
      }
      expect(value["outcome"], entry.id).toMatchObject({
        ok: false,
        code: "PROCEDURE_SCHEMA_INVALID",
      });
      expect(value["outcome"]["model"], entry.id).toBeUndefined();
      expect(value["outcome"]["evidence"], entry.id).toBeUndefined();
      expect(value["semanticAudit"], entry.id).toBeUndefined();
      const kinds = Array.isArray(value["debugEvents"])
        ? value["debugEvents"].map((event: unknown) => (isJsonObject(event) ? event["kind"] : undefined))
        : [];
      expect(kinds, entry.id).toContain("conversion_failure");
      expect(kinds, entry.id).not.toContain("canonical_model");
      expect(kinds, entry.id).not.toContain("evidence_validation");
    }
  });

  it("stores derived replay output apart from paid output and labels it", () => {
    expect(manifest.derived.map((entry) => entry.derivedFrom).sort())
      .toEqual(["a1-e2e", "a3-information-rerun"]);
    for (const entry of manifest.derived) {
      const value: unknown = readRecordedJson(entry.artifact);
      const source = manifest.recordings.find((recording) => recording.id === entry.derivedFrom);
      expect(value).toMatchObject({
        artifactKind: DERIVED_ARTIFACT_KIND,
        paidModelOutput: false,
        derivedFrom: { fixture: source?.fixture, sanitizedSha256: source?.sanitizedSha256 },
      });
    }
  });

  it("reproduces each derived model and normalization from its paid DTOs", () => {
    for (const entry of manifest.derived) {
      const source = manifest.recordings.find((recording) => recording.id === entry.derivedFrom);
      if (source === undefined) throw new TypeError(`${entry.id} has no source recording.`);
      const replay = replayRecordedDtos(readRecordedJson(source.fixture));
      expect(readRecordedJson(entry.artifact)).toMatchObject({
        canonicalModel: JSON.parse(JSON.stringify(replay.model)),
        normalizations: JSON.parse(JSON.stringify(replay.normalizations)),
      });
    }
  });

  it("keeps synthetic fixtures out of the recorded directory", () => {
    expect(readdirSync(RECORDED_FIXTURE_ROOT).sort()).toEqual([
      "README.md",
      "derived",
      "expected-outcomes.json",
      "manifest.json",
      "paid",
    ]);
  });
});

describe("recorded fixture sanitization", () => {
  it("finds no credentials, headers, workspace identifiers, or local paths", () => {
    for (const path of listFiles(RECORDED_FIXTURE_ROOT).filter((file) => file.endsWith(".json"))) {
      const value: unknown = JSON.parse(readFileSync(path, "utf8"));
      expect(findForbiddenContent(value), path).toEqual([]);
    }
  });

  it("detects forbidden content when it is present", () => {
    const issues = findForbiddenContent({
      workspaceId: "value",
      headers: {},
      note: "C:\\Users\\someone\\file.json",
      key: "sk-ant-example",
    });
    expect(issues).toEqual(expect.arrayContaining([
      "$.workspaceId: forbidden field",
      "$.headers: forbidden field",
      "$.note: local absolute path",
      "$.key: Anthropic key prefix",
    ]));
  });

  it("is deterministic and leaves sanitized recordings unchanged", () => {
    for (const entry of manifest.recordings) {
      const bytes = fixtureBytes(entry.fixture).toString("utf8");
      const first = sanitizeRecording(layoutOf(entry.id), JSON.parse(bytes));
      const second = sanitizeRecording(layoutOf(entry.id), JSON.parse(bytes));
      expect(first.transformations, entry.id).toEqual([]);
      expect(serializeFixture(first.sanitized), entry.id).toBe(bytes);
      expect(serializeFixture(second.sanitized), entry.id).toBe(bytes);
    }
  });

  it("removes run timestamps and workspace metadata", () => {
    const { sanitized, transformations } = sanitizeRecording("harness_record", {
      recordKind: "example",
      runStartedAt: "2026-01-01T00:00:00.000Z",
      requestConfiguration: { model: "example", workspaceHeaderConfigured: true },
      calls: [{ call: 1, startedAt: "2026-01-01T00:00:00.000Z" }],
    });
    expect(sanitized).toEqual({
      recordKind: "example",
      requestConfiguration: { model: "example" },
      calls: [{ call: 1 }],
    });
    expect(transformations.map((entry) => entry.field)).toEqual([
      "runStartedAt",
      "requestConfiguration.workspaceHeaderConfigured",
      "calls[].startedAt",
    ]);
  });

  it("stops on a field it cannot classify", () => {
    expect(() => sanitizeRecording("harness_record", { unexpectedField: true }))
      .toThrow("Unrecognized recording field unexpectedField");
    expect(() => sanitizeRecording("live_extraction_recording", { configuration: { other: 1 } }))
      .toThrow("Unrecognized recording field configuration.other");
  });
});

describe("recorded test gating", () => {
  it("has no test that skips when a file is absent", () => {
    const gate = new RegExp(`(?:runIf|skipIf)\\(\\s*!?${"exists"}Sync`, "u");
    const gated = listFiles("tests")
      .filter((path) => path.endsWith(".ts"))
      .filter((path) => gate.test(readFileSync(path, "utf8")));
    expect(gated).toEqual([]);
  });

  it("allows only the documented collector environment gate", () => {
    const conditional = /\b(?:it|test|describe)\.(?:runIf|skipIf|skip)\(/u;
    const gated = listFiles("tests")
      .filter((path) => path.endsWith(".ts"))
      .filter((path) => !normalized(path).endsWith("recorded-fixtures.test.ts"))
      .filter((path) => conditional.test(readFileSync(path, "utf8")))
      .map(normalized);
    expect(gated).toEqual(["tests/collector/collect.test.ts"]);
  });
});
