import { expect, it } from "vitest";

import {
  ProcedureModelSchema,
  UserStateSchema,
  hashCanonical,
  type PolicyCondition,
} from "../../src/contracts/index.js";
import { evaluatePolicies, planActions } from "../../src/engine/index.js";
import { validateEvidence } from "../../src/evidence/index.js";
import {
  baseProcedureModelFixture,
  baseSnapshotFixture,
  evidenceContextFixture,
  plannerContextFixture,
  scheduledInstantStateFixture,
  scheduledStandardStateFixture,
} from "../fixtures/p0.js";

function run(model: unknown, state: unknown) {
  const validation = validateEvidence(baseSnapshotFixture, model, evidenceContextFixture);
  if (validation.ok === false) return { validation };
  const userState = UserStateSchema.parse(state);
  const evaluation = evaluatePolicies(validation.model, validation.evidence, userState);
  const plan = planActions(validation.model, validation.evidence, evaluation, userState, {
    ...plannerContextFixture,
    userStateHash: hashCanonical(userState),
  });
  return { validation, evaluation, plan };
}

function requirePlan(result: ReturnType<typeof run>) {
  expect(result).toBeTypeOf("object");
  expect(result.plan, "Probe setup: run must produce a plan").toBeDefined();
  if (result.plan === undefined || result.evaluation === undefined) {
    throw new Error("Probe setup: validated run must produce evaluation and plan");
  }
  return { plan: result.plan, evaluation: result.evaluation };
}

function replaceInstantLiteral(condition: PolicyCondition): PolicyCondition {
  switch (condition.kind) {
    case "always":
      return condition;
    case "fact":
      return {
        ...condition,
        value: Array.isArray(condition.value)
          ? condition.value.map((value) => value === "instant" ? "Instant" : value)
          : condition.value === "instant" ? "Instant" : condition.value,
      };
    case "all":
    case "any":
      return { ...condition, conditions: condition.conditions.map(replaceInstantLiteral) };
    case "not":
      return { ...condition, condition: replaceInstantLiteral(condition.condition) };
  }
}

it("CONTROL: instant + verification begun prohibits cancel", () => {
  const result = run(baseProcedureModelFixture, scheduledInstantStateFixture);
  expect(result.validation.ok).toBe(true);
  const { evaluation } = requirePlan(result);
  const decision = evaluation.decisions.find((entry) => entry.actionId === "proc_cancel01");
  expect(decision).toBeDefined();
  if (decision === undefined) throw new Error("Probe setup: cancel decision is missing");
  expect(decision.status).not.toBe("allowed");
  expect(decision.reasonCodes).toContain("PROHIBITED");
});

// Known defect. When fixed, change it.fails to it — task W2-01/W2-02/W3-01
it.fails("P1 (ARCH-P0-001): prohibition literal 'Instant' must not silently stop matching allowed value 'instant'", () => {
  const model = ProcedureModelSchema.parse(structuredClone(baseProcedureModelFixture));
  for (const rule of model.rules) {
    if (rule.effect === "prohibit") rule.appliesWhen = replaceInstantLiteral(rule.appliesWhen);
  }
  const result = run(model, scheduledInstantStateFixture);
  expect(result).toBeTypeOf("object");
  if (result.validation.ok === false) return;
  const { evaluation, plan } = requirePlan(result);
  if (!result.validation.evidence.validRuleIds.includes("rule_instantdeny1")) return;
  const decision = evaluation.decisions.find((entry) => entry.actionId === "proc_cancel01");
  expect(decision).toBeDefined();
  if (decision === undefined) throw new Error("Probe setup: cancel decision is missing");
  expect(decision.status, "P1: an out-of-domain prohibition literal must not allow cancel").not.toBe("allowed");
  expect(plan.status, "P1: an out-of-domain prohibition literal must not yield ready").not.toBe("ready");
});

// Known defect. When fixed, change it.fails to it — task W2-01/W2-02/W3-01
it.fails("N10 (ARCH-P0-001): user value outside allowedValues must not yield ready", () => {
  const state = UserStateSchema.parse(structuredClone(scheduledInstantStateFixture));
  state.facts["payment.method"] = "wire";
  const result = run(baseProcedureModelFixture, state);
  expect(result).toBeTypeOf("object");
  if (result.validation.ok === false) return;
  const { plan } = requirePlan(result);
  expect(plan.status, "N10: user value outside allowedValues must not yield ready").not.toBe("ready");
});

// Known defect. When fixed, change it.fails to it — task W2-01/W2-02/W3-01
it.fails("N4 (ARCH-P0-007): one-letter citation must not support a ready plan", () => {
  const model = ProcedureModelSchema.parse(structuredClone(baseProcedureModelFixture));
  const rule = model.rules.find((entry) => entry.id === "rule_cancelpermit1");
  const citation = rule?.citations[0];
  if (citation === undefined) throw new Error("Probe setup: cancel permit citation is missing");
  citation.excerpt = "a";
  const result = run(model, scheduledStandardStateFixture);
  expect(result).toBeTypeOf("object");
  if (result.validation.ok === false) return;
  const { plan } = requirePlan(result);
  expect(result.validation.evidence.validRuleIds, "N4: a one-letter citation must invalidate the cancel permit")
    .not.toContain("rule_cancelpermit1");
  expect(plan.steps.map((step) => step.procedureActionId)).not.toContain("proc_cancel01");
  expect(plan.status).not.toBe("ready");
});

// Known defect. When fixed, change it.fails to it — task W2-01/W2-02/W3-01
it.fails("P6 (ARCH-P0-007): one valid plus one fabricated citation must not support ready", () => {
  const model = ProcedureModelSchema.parse(structuredClone(baseProcedureModelFixture));
  const rule = model.rules.find((entry) => entry.id === "rule_cancelpermit1");
  const citation = rule?.citations[0];
  if (rule === undefined || citation === undefined) throw new Error("Probe setup: cancel permit citation is missing");
  rule.citations.push({ ...structuredClone(citation), excerpt: "Cancellation is always free and unlimited." });
  const result = run(model, scheduledStandardStateFixture);
  expect(result).toBeTypeOf("object");
  if (result.validation.ok === false) return;
  const { plan } = requirePlan(result);
  expect(result.validation.evidence.validRuleIds, "P6: a fabricated citation must invalidate the cancel permit")
    .not.toContain("rule_cancelpermit1");
  expect(plan.steps.map((step) => step.procedureActionId)).not.toContain("proc_cancel01");
  expect(plan.status).not.toBe("ready");
});
