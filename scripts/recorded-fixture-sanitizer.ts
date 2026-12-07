import { createHash } from "node:crypto";

/**
 * Pure sanitization rules for committed paid recordings. Fields are handled by
 * explicit lists, never by a best guess: an unrecognized field stops the run.
 * Nothing here reads the filesystem, so the rules can be tested from a clean
 * checkout where the original recordings do not exist.
 */
export const SANITIZER_VERSION = 1;

export type RecordingLayout = "harness_record" | "live_extraction_recording";

export type JsonObject = Readonly<Record<string, unknown>>;

export type FieldTransformation = Readonly<{
  action: "removed";
  field: string;
  reason: string;
}>;

export type SanitizedRecording = Readonly<{
  sanitized: JsonObject;
  transformations: readonly FieldTransformation[];
}>;

type FieldRule = Readonly<{
  keep: ReadonlySet<string>;
  remove: ReadonlyMap<string, string>;
}>;

const RUN_TIMESTAMP = "Run timestamp that replay does not need.";
const ENVIRONMENT_METADATA = "Environment metadata that replay does not need.";
const WORKSPACE_METADATA = "Workspace metadata, removed even though it is only a boolean.";

const HARNESS_TOP_LEVEL: FieldRule = {
  keep: new Set([
    "schemaVersion",
    "recordKind",
    "runLabel",
    "goal",
    "portalUrl",
    "goalScope",
    "requestConfiguration",
    "requestCount",
    "calls",
    "estimatedCostUsd",
    "snapshot",
    "debugEvents",
    "outcome",
    "semanticAudit",
  ]),
  remove: new Map([
    ["createdAt", RUN_TIMESTAMP],
    ["runStartedAt", RUN_TIMESTAMP],
    ["runCompletedAt", RUN_TIMESTAMP],
  ]),
};

const HARNESS_REQUEST_CONFIGURATION: FieldRule = {
  keep: new Set([
    "model",
    "maxTokens",
    "sdkMaxRetries",
    "extractorMaxTransientRetries",
    "requestLimit",
    "costLimitUsd",
    "inputUsdPerMillionTokens",
    "outputUsdPerMillionTokens",
    "nodeUseSystemCa",
    "runDeadlineMs",
  ]),
  remove: new Map([["workspaceHeaderConfigured", WORKSPACE_METADATA]]),
};

const HARNESS_CALL: FieldRule = {
  keep: new Set([
    "call",
    "model",
    "maxTokens",
    "requestInputByteUpperBound",
    "projectedTotalBeforeRequestUsd",
    "timeoutMs",
    "systemChars",
    "userChars",
    "schemaBytes",
    "responseModel",
    "stopReason",
    "contentBlockTypes",
    "usage",
  ]),
  remove: new Map([
    ["startedAt", RUN_TIMESTAMP],
    ["completedAt", RUN_TIMESTAMP],
  ]),
};

const RECORDING_TOP_LEVEL: FieldRule = {
  keep: new Set([
    "artifactKind",
    "recordingVersion",
    "recordingStatus",
    "configuration",
    "snapshotSummary",
    "sourceSnapshot",
    "focusedSourceCatalog",
    "stage1Dto",
    "stage2Dto",
    "canonicalConversionDto",
    "canonicalModel",
    "evidenceResult",
    "validationIssues",
    "provenance",
    "pipelineSummary",
    "outcome",
    "attempts",
    "procedureModel",
    "evidenceValidation",
    "debugEvents",
  ]),
  remove: new Map([["createdAt", RUN_TIMESTAMP]]),
};

const RECORDING_CONFIGURATION: FieldRule = {
  keep: new Set([
    "model",
    "maxTokens",
    "modelOutputTokenLimit",
    "collectorUrl",
    "extractionMode",
  ]),
  remove: new Map([
    ["environmentSource", ENVIRONMENT_METADATA],
    ["workspaceConfigured", WORKSPACE_METADATA],
  ]),
};

/** Fields that must match the source exactly, because replay depends on them. */
export const PRESERVED_FIELDS: Readonly<Record<RecordingLayout, readonly string[]>> = {
  harness_record: ["goal", "goalScope", "snapshot", "debugEvents", "outcome", "semanticAudit"],
  live_extraction_recording: [
    "sourceSnapshot",
    "focusedSourceCatalog",
    "stage1Dto",
    "stage2Dto",
    "canonicalConversionDto",
    "canonicalModel",
    "evidenceResult",
    "validationIssues",
    "provenance",
    "pipelineSummary",
    "outcome",
    "procedureModel",
    "evidenceValidation",
    "debugEvents",
  ],
};

export function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function applyRule(
  input: JsonObject,
  rule: FieldRule,
  path: string,
  transformations: FieldTransformation[],
): Record<string, unknown> {
  const output: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    const field = path.length === 0 ? key : `${path}.${key}`;
    const removalReason = rule.remove.get(key);
    if (removalReason !== undefined) {
      if (!transformations.some((entry) => entry.field === field)) {
        transformations.push({ action: "removed", field, reason: removalReason });
      }
      continue;
    }
    if (!rule.keep.has(key)) {
      throw new TypeError(`Unrecognized recording field ${field}. Classify it before sanitizing.`);
    }
    output[key] = value;
  }
  return output;
}

function nestedObject(input: JsonObject, key: string): JsonObject | undefined {
  const value = input[key];
  if (value === undefined) return undefined;
  if (!isJsonObject(value)) throw new TypeError(`Recording field ${key} must be an object.`);
  return value;
}

function sanitizeHarnessRecord(
  input: JsonObject,
  transformations: FieldTransformation[],
): JsonObject {
  const output = applyRule(input, HARNESS_TOP_LEVEL, "", transformations);
  const configuration = nestedObject(input, "requestConfiguration");
  if (configuration !== undefined) {
    output["requestConfiguration"] = applyRule(
      configuration,
      HARNESS_REQUEST_CONFIGURATION,
      "requestConfiguration",
      transformations,
    );
  }
  const calls = input["calls"];
  if (calls !== undefined) {
    if (!Array.isArray(calls)) throw new TypeError("Recording field calls must be an array.");
    output["calls"] = calls.map((call: unknown) => {
      if (!isJsonObject(call)) throw new TypeError("Recording call entries must be objects.");
      return applyRule(call, HARNESS_CALL, "calls[]", transformations);
    });
  }
  return output;
}

function sanitizeExtractionRecording(
  input: JsonObject,
  transformations: FieldTransformation[],
): JsonObject {
  const output = applyRule(input, RECORDING_TOP_LEVEL, "", transformations);
  const configuration = nestedObject(input, "configuration");
  if (configuration !== undefined) {
    output["configuration"] = applyRule(
      configuration,
      RECORDING_CONFIGURATION,
      "configuration",
      transformations,
    );
  }
  return output;
}

export function sanitizeRecording(layout: RecordingLayout, input: unknown): SanitizedRecording {
  if (!isJsonObject(input)) throw new TypeError("A recording root must be an object.");
  const transformations: FieldTransformation[] = [];
  const sanitized =
    layout === "harness_record"
      ? sanitizeHarnessRecord(input, transformations)
      : sanitizeExtractionRecording(input, transformations);
  return { sanitized, transformations };
}

const FORBIDDEN_KEYS: readonly RegExp[] = [
  /^(?:authorization|cookie|set-cookie|x-api-key|api[-_]?key|headers?|password|secret|credentials?)$/iu,
  /workspace/iu,
  /^(?:createdAt|runStartedAt|runCompletedAt|startedAt)$/u,
];

const FORBIDDEN_VALUES: readonly Readonly<{ pattern: RegExp; reason: string }>[] = [
  { pattern: /sk-ant-/u, reason: "Anthropic key prefix" },
  { pattern: /wrkspc_/u, reason: "workspace identifier" },
  { pattern: /\bbearer\s+[a-z0-9._-]{8,}/iu, reason: "bearer token" },
  { pattern: /(?:^|[^a-z])[a-z]:[\\/](?:users|windows|program files)/iu, reason: "local absolute path" },
  { pattern: /[\\/](?:users|home)[\\/][a-z0-9._-]+[\\/]/iu, reason: "local absolute path" },
];

/** Returns every forbidden key or value, as `path: reason`. An empty result is clean. */
export function findForbiddenContent(value: unknown, path = "$"): readonly string[] {
  if (typeof value === "string") {
    return FORBIDDEN_VALUES.filter(({ pattern }) => pattern.test(value)).map(
      ({ reason }) => `${path}: ${reason}`,
    );
  }
  if (Array.isArray(value)) {
    return value.flatMap((entry: unknown, index) => findForbiddenContent(entry, `${path}[${index}]`));
  }
  if (!isJsonObject(value)) return [];
  return Object.entries(value).flatMap(([key, entry]) => [
    ...(FORBIDDEN_KEYS.some((pattern) => pattern.test(key)) ? [`${path}.${key}: forbidden field`] : []),
    ...findForbiddenContent(entry, `${path}.${key}`),
  ]);
}

/** Stable bytes: original key order, two-space indent, LF, one trailing newline. */
export function serializeFixture(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

export function sha256(content: string | Uint8Array): string {
  return createHash("sha256").update(content).digest("hex");
}

export function preservedContentHashes(
  layout: RecordingLayout,
  value: JsonObject,
): Readonly<Record<string, string>> {
  return Object.fromEntries(
    PRESERVED_FIELDS[layout]
      .filter((field) => value[field] !== undefined)
      .map((field) => [field, sha256(JSON.stringify(value[field]))]),
  );
}
