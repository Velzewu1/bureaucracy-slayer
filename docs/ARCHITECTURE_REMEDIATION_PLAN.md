# Bureaucracy Slayer Architecture Remediation Plan

Review date: 2026-11-03
Reviewed commit: `f0bd37c0c9c61e4aa15a0733f2a2af0cfdce4133` on `main`
Stage: post-hackathon hardening
Last updated: 2026-11-05, recording owner decisions D-1, D-2, D-4 and D-10
Status: Milestone 0 is implemented and awaiting fixture review. Milestones 1 to 6 are not started.

Audience: the project owner and the engineers or agents who will implement this work. Read `ARCHITECTURE.md` and `AGENTS.md` first. If this plan and those documents disagree, resolve the disagreement before changing code.

## How to read the evidence

- `file:line` references point at the reviewed commit.
- `P1` to `P9` and `N1` to `N13` name offline probes. Appendix A describes each one well enough to rewrite it as a regression test.
- **Saved model** means a `ProcedureModel` rebuilt from the saved Claude output for A1 or A3. **Synthetic** means a small hand-built snapshot and model. Mutating a saved model shows what the deterministic layers would accept. It does not show how often Claude would produce that output.
- Status `confirmed` means reproduced or read directly in current code. `partial` means part of the claim is confirmed and the rest is not. `unconfirmed` means it needs an experiment, listed in section 8.

---

## 1. Executive summary

The deterministic core is sound for the inputs it was tested on. Three-valued logic, closed-world permission, prohibition dominance, evidence gating and the no-auto-execution boundary all held under probing. The saved A1, A2 and A3 models produce their expected outcomes.

The weakness is at the edges of that core. The engine correctly evaluates whatever rules it receives, but nothing checks that those rules are complete, or that their values can match user facts. Seven realistic or demonstrable paths can therefore show a wrong or unjustified `ready`:

| Path | Example | Reachable today? |
|---|---|---|
| Rule and user vocabulary differ | The rule says `Instant`, the user says `instant`, and the prohibition never fires | Yes, for any Live run. Claude's casing varied between saved runs |
| A restriction or requirement is omitted, narrowed or inverted | Removing a requirement from the saved A3 model still gives `ready` | Yes, if Claude omits it. The audit screens only permit qualifiers |
| The UI shows an outdated result | Changing Standard to Instant leaves "Safe route found" visible until Replan | Yes, in All Facts view |
| The goal is not the one the model answered | "Apply for a mortgage" passes grounding, and a cancel-transfer model is accepted for it | Pre-transport leak confirmed. Claude's response is unconfirmed |
| A trust step is skipped | "Verified fixture" shows `ready` where the audit requires `review_required` | Yes, in `verified_fixture` mode |
| An action is bound to the wrong control | "Cancel transfer" bound to "Delete my account" gives `ready` | Only if Claude mis-binds. The UI does show the true label |
| Citations are weaker than documented | A one-letter excerpt, or one valid plus one fabricated citation, is accepted | The first passes Live Stage 1. The second is blocked by Stage 1 |

Separately, Live reliability is **unproven**, not merely unmeasured:

- No Live run has completed since the last two extraction fixes.
- No saved run used the server path the product actually uses.
- The harness behind the saved runs is not in the repository.
- The recordings that protect A1, A2 and A3 are untracked, and their tests silently skip on a clean checkout.

**Recommended order:** first protect the regression baseline, then remove the false-ready paths, then unify the trust sequence and contracts. Paid validation comes last, so the money is spent once on the code that will actually ship.

**Owner decisions recorded on 2026-11-04** (section 17):

- **D-4, scope:** Northstar is the supported product. A bounded set of configured, controlled, allowlisted sites is the intended next scope. Arbitrary public websites are not supported and are not an implicit requirement. Priorities stay Northstar-based. *Superseded in part by D-11 (2026-12-07): one configured public origin, https://www.uscis.gov, for the 6-week experiment. Arbitrary public websites remain unsupported.*
- **D-1, recordings:** sanitized copies may be committed, under the rules in section 13. Fixture creation is its own reviewed milestone, finished before any audit or validator change.
- **D-10, harness:** the historical harness is not being reconstructed. A new harness drives the production server and orchestration path, and no paid run happens until all earlier milestones pass and fresh authorization is given.

### Summary table

| ID | Priority | Finding | Status | Scope | Depends on |
|----|----------|---------|--------|-------|------------|
| ARCH-P0-001 | P0 | Rule values and user facts are not constrained to one vocabulary | confirmed | M | P1-003 |
| ARCH-P0-002 | P0 | Restrictive rules can be omitted, narrowed or inverted without detection | confirmed | L | P0-001, P1-003 |
| ARCH-P0-003 | P0 | A stale `ready` remains visible after a fact edit | confirmed | S | none |
| ARCH-P0-004 | P0 | Weakly grounded goals reach paid extraction, and output is never checked against the goal | partial | M | P1-003 |
| ARCH-P0-005 | P0 | Verified fixture and saved replay bypass the Semantic Audit | confirmed | S | P1-003 |
| ARCH-P0-006 | P0 | Action bindings have no purpose or kind check | confirmed | M | P1-003 |
| ARCH-P0-007 | P0 | Citation acceptance is weaker than documented | confirmed | S | P1-003 |
| ARCH-P1-001 | P1 | No post-fix Live pass through the server path | confirmed | M | Milestones 0 to 4, P1-007, P1-008, fresh authorization |
| ARCH-P1-002 | P1 | Live runs cannot be reproduced from the repository | confirmed | L | P1-003, P1-005, P2-002 |
| ARCH-P1-003 | P1 | Recordings are untracked and their tests silently skip | confirmed | M | none |
| ARCH-P1-004 | P1 | Collector truncation is invisible to downstream coverage checks | confirmed | M | P2-001 |
| ARCH-P1-005 | P1 | Failed paid runs lose their output and diagnostics | confirmed | M | none |
| ARCH-P1-006 | P1 | Long audit excerpts fail after the paid calls | confirmed | S | none |
| ARCH-P1-007 | P1 | Site changes do not invalidate an existing route | confirmed | L | P2-001, P2-005 |
| ARCH-P1-008 | P1 | Paid work cannot be cancelled, and idempotency does not survive restart | confirmed | M | none |
| ARCH-P2-001 | P2 | Evaluation and plan bind by ID or revision, not content hash | confirmed | M | D-5 |
| ARCH-P2-002 | P2 | The trust sequence is composed separately per provider, and UI imports break the documented direction | confirmed | L | P0-005, D-6 |
| ARCH-P2-003 | P2 | Domain vocabulary and a legacy goal path sit in generic modules | confirmed | M | P0-004 |
| ARCH-P2-004 | P2 | Unused single-stage extraction surface remains | confirmed | S | none |
| ARCH-P2-005 | P2 | Plan steps lack page, URL and subject identity | confirmed | M | none |
| ARCH-P2-006 | P2 | Goals have no primary or alternative meaning, so ties resolve by ID | partial | M | P0-004 |
| ARCH-P2-007 | P2 | Several contract fields are unused, constant or overloaded | confirmed | M | P2-001 |
| ARCH-P2-008 | P2 | No automated vertical-slice test exists | confirmed | L | P1-003 |
| ARCH-P2-009 | P2 | Documentation describes the hackathon system, not the current one | confirmed | M | P1-002 |
| ARCH-P3-001 | P3 | Planner warnings are never rendered | confirmed | S | none |
| ARCH-P3-002 | P3 | Fixture scenarios are unreachable from the UI | confirmed | S | P0-005 |
| ARCH-P3-003 | P3 | No error boundary, and internal errors reach users verbatim | partial | S | none |
| ARCH-P3-004 | P3 | Degraded evidence and mock provenance are under-explained | confirmed | S | P0-007 |
| ARCH-P3-005 | P3 | Repository hygiene problems | confirmed | S | D-9 |

Second-site gate: under D-4, P1-004 and P1-007 keep their P1 priority, but must be finished before any second controlled site is enabled. See section 9.

---

## 2. Current verified baseline

### Repository state

| Item | Value |
|---|---|
| Directory | `C:\Users\Ansar\OneDrive\Documents\bureaucracy_slayer` |
| Branch and HEAD | `main` at `f0bd37c` |
| `master` | `59581e1`, 2 commits behind `main`. `git diff master main` is empty, so the trees are identical |
| Tracked tree | Clean, with no staged or unstaged changes and no stash |
| Untracked at start | `Untitled`, 8 `artifacts/live-*` files, `presentation/` |
| Worktrees | 21 |
| `feat/browser-extension` | 3 behind, 6 ahead of `main`. Not inspected and not modified |
| Dependencies | Node `^20.19.0 \|\| >=22.12.0`, TypeScript strict, Zod 4.1.12, Playwright 1.64.1, Anthropic SDK 0.135.0, React 19.2, Vite 7.3.7, Vitest 4.1.12 |

### Documents reviewed

Read in full for this plan: `ARCHITECTURE.md`, `AGENTS.md`, `README.md`, `package.json`, `tsconfig.json` and `vite.ui.config.ts`. `tsconfig.json` enables every strict option `AGENTS.md` requires.

The runbook, pitch script and `docs/live-extraction-*.md` files were read in the audit on the same commit, and were re-checked here by targeted search. `presentation/` was not used as evidence.

### Evidence artifacts

All files were read only. Probes loaded them and did not write to them.

| File | Tracked? | Role | Outcome |
|---|---|---|---|
| `artifacts/live-a1-prerequisite-repair-2026-10-18T09-29-07-709Z.json` | No | A1 | `evidence_valid` |
| `artifacts/live-a2-recovery-2026-10-18T09-36-55-015Z.json` | No | A2 | `review_required` |
| `artifacts/live-a3-unauthorized-2026-10-18T09-46-05-378Z.json` | No | Earlier A3 | `evidence_valid` |
| `artifacts/live-a3-information-rerun-2026-10-18T10-13-12-569Z.json` | No | A3 rerun | **Failed:** `PROCEDURE_SCHEMA_INVALID` |
| `artifacts/live-e2e-A1-2026-10-18T08-46-30-180Z.json` | No | Early A1 | **Failed:** `PROCEDURE_SCHEMA_INVALID` |
| `artifacts/live-extraction-debug.json` | Yes | Replay input | Used by `auditgap` and resume tests |
| `artifacts/validated-offline-demo-2026-10-17.json` | Yes | Replay scenarios | `auditgap` comparison |

### Timing of Live evidence against the fixes

| Event | UTC time |
|---|---|
| A1 run | 09:29 |
| A2 run | 09:36 |
| Earlier A3 run | 09:46 |
| `90e78f9` information facts fix | 10:03 |
| A3 rerun (failed on the ID bug) | 10:13 |
| `831c284` canonical model ID fix | 10:26 |

No Live extraction has succeeded after `831c284`. Only the A3 rerun came after `90e78f9`, and it failed.

### Checks executed in this review

No Anthropic call and no Live extraction was made.

| Check | Result |
|---|---|
| `npm.cmd run typecheck` | Pass |
| `npm.cmd test` | 46 files. 480 passed, 4 skipped |
| `npm.cmd run test:ui` | 11 files, 97 passed |
| `npm.cmd run test:live-integration` | 3 files, 46 passed |
| `git diff --check` | Pass, re-run after writing this file. The new file was also checked with `git diff --no-index --check` |
| Offline probes (Appendix A) | Run against the real modules at this commit |
| Saved-model replay of A1, A2 and A3 | Re-run, output identical to the audit's replay |
| Integrity of `Untitled` and `artifacts/` | 13 of 13 baseline checksums match after this review |

Carried forward from the audit of the same commit on 2026-11-03, not repeated here:

- Clean `git archive` export: 474 passed, 10 skipped.
- `build:ui` and `portal:build`.
- Portal unit and Playwright tests.
- Collector recollection, which matched saved snapshot hash `338ff95e…` exactly.
- Chromium driving of the offline UI, including the stale-result screenshot.

The stale-result code path in ARCH-P0-003 was re-read in this review, but the browser run was not repeated. The UI has never been exercised against a real Live backend.

### What prevents reproduction from Git alone

1. The A1, A2, A3 and rerun recordings are untracked.
2. Ten tests skip on a clean checkout: nine gated on those recordings and one on `COLLECTOR_TEST_URL`.
3. Three of those tests could not run in this checkout, because `artifacts/live-extraction-sonnet-20261017-133558.json` was not in it (`tests/extractor/semantic-audit.test.ts:41`). This plan first said the file did not exist. That was wrong: it is an untracked file in the `slayer-recorded-sonnet` worktree.
4. The harness that produced the saved runs is absent. They all used port 5280, which production rejects (`src/orchestration/live-extraction-pipeline.ts:84-92`).
5. `scripts/live-extraction.ts:19,492` hardcodes the legacy goal, so it cannot rerun A1, A2 or A3.
6. The probes behind this plan live in a temporary directory. Appendix A preserves their definitions.

### Scope note

The brief ended at Phase 7 with an unclosed code block after `git diff --check`. Any instructions after that point were not received.

---

## 3. Architecture risk map

| Stage | Holds up | Weakness | Items |
|---|---|---|---|
| Goal and request validation | NFKC normalization, size limits, control-character rejection, server-owned portal | Goal is free text with no later use as a constraint | P0-004 |
| Job and idempotency | Single worker, goal and portal binding, tombstones | In-memory only, no abort, failure output discarded | P1-005, P1-008 |
| Collector | Same-origin limits, read-only methods, stable hashes | Caps truncate silently | P1-004 |
| Source selection | Budgets enforced, incomplete coverage stops before transport, ambiguity guard | Candidate filter accepts page-mention overlap | P0-004 |
| Stage 1 | Strict DTO, exact citation match, graph validation | No value-membership or excerpt-quality check | P0-001, P0-007 |
| Stage 2 | Reference and mapping completeness | No purpose check on bindings or goals | P0-004, P0-006 |
| Canonical conversion | Deterministic, narrow ID repair | Sound | none |
| Semantic Audit | Structural permit screening | Permit-only, and "represented" means a restriction exists, not that it is correct | P0-002 |
| Evidence validation | Reference, hash and availability checks | Any one valid citation suffices, no kind check, recompute of snapshot hashes is left to callers | P0-006, P0-007, P2-002 |
| Evaluator | Correct Kleene logic and precedence in every probe | Exact string matching makes vocabulary drift a logic failure | P0-001 |
| Planner | Correct gating and staleness on IDs | Revision-only binding, steps lack location | P2-001, P2-005 |
| Decision Intelligence | Pure, no state mutation | Throws on stale evaluation, ties resolve by ID | P2-006, P3-003 |
| UI | Clear provenance, no policy logic | Stale display, warnings hidden | P0-003, P3-001 |

**Defect classes used in this plan:** real correctness or security defect (all P0, P1-004, P1-006, P1-007), Live reliability (remaining P1), maintainability debt (P2), product UX debt (P3-001 to P3-004), and Northstar or demo limitation (section 9). Second-site and public-web concerns are kept apart from current priorities, in section 9.

---

## 4. Confirmed P0 findings

### ARCH-P0-001: Rule values and user facts are not constrained to one vocabulary

- **Priority and category:** P0, correctness defect.
- **Status:** confirmed. Covers reported items 1 and 9.
- **Evidence:**
  - `src/evidence/validate.ts:101-110` checks types, and that `allowedValues` match the type. It never checks that a rule's value is an allowed value.
  - `src/extractor/staged.ts:207-221` has the same gap at Stage 1.
  - `src/engine/conditions.ts:36-38` compares strictly, as it should.
  - `src/ui/components/UserStatePanel.tsx:65-79` renders a free text input when `allowedValues` is absent.
  - Saved A1 declares `transfer_status` and `transfer_type` as strings with no `allowedValues`.
  - Claude's vocabulary moved between runs. `live-e2e-A1` used `"Scheduled"` and `"Completed"` alongside lowercase `"standard"` and `"instant"`. The later A1 used all lowercase.
  - Probes P1, P2, N5b, N9, N10.
- **Decision:** D-2 (section 17) sets the semantics. This item determines the smallest fail-closed enforcement boundary for them.
- **Failure scenarios:**
  - P1: the prohibition says `Instant`, and the user selects allowed value `instant`. Audit clear, evidence valid, `ready`.
  - P2: the same with free text, where the prohibition is lowercase and the user types `Instant`.
  - N5b: the permit says `status neq "completed"`, and the user types `Completed`. `ready`.
  - N10: a user value of `wire`, outside `allowedValues`, gives `ready`. The UI's select prevents this for enumerated facts, but no boundary enforces it.
  - N9: with saved A1, `Scheduled` or a trailing space gives `blocked: NOT_PERMITTED`. Safe, but the reason is wrong and the user cannot tell why.
- **Impact:** a user can be told a prohibited action is safe, and the failure is invisible. The opposite failure wrongly refuses eligible users.
- **Root cause:** `allowedValues` is optional documentation, not a contract. Facts have no canonical domain, yet the engine correctly treats values as exact.
- **Affected:** `src/contracts/procedure.ts`, `src/evidence/validate.ts`, `src/extractor/staged.ts`, `src/extractor/prompt.ts`, `src/extractor/compact.ts`, `src/ui/components/UserStatePanel.tsx`, `src/ui/guidedPersonalization.ts`, `src/decision/`. Contracts: `UserFactDefinition`, `UserState`.
- **Recommended direction (D-2):**
  1. **Model validation.** In `validateEvidence`, a rule that compares a string fact is rejected with `REFERENCE_INVALID` when that fact has no non-empty `allowedValues`, or when a string literal in its `eq`, `neq`, `in` or `not_in` condition is not an exact member. This covers `appliesWhen` and `requirement`, at any nesting depth. It reuses the existing rule-rejection path, so a rejected permit or prohibition already leads to review. Stage 1 applies the same check so that an invalid model can fail before Stage 2 is paid for.
  2. **User-state validation.** Add one shared check that compares each string fact value with the fact's declared set. A value outside it yields a typed review result, never an ordinary non-match and never `ready`. It runs in the engine path, using `model.factDefinitions`, so that no provider can skip it.
  3. **UI.** Decision-bearing string facts render a bounded selection from canonical `allowedValues`. Free text is not offered for them. Presentation labels may differ from canonical values.
  4. **Extraction.** Stage 1 must declare the closed set when the source supports it. If the complete set cannot be established, the rule or model requires review. No closed set is invented, and none is inferred from rule literals, which prove that a value is referenced, not that the domain is complete.
  5. **High-cardinality and sensitive data.** Reference numbers, descriptions, names, account identifiers and email addresses are not modeled as decision-bearing enumerated strings. They become non-sensitive boolean availability or supplied facts where policy only needs that distinction. Saved A3 already models them this way.
  6. **Boundary decision.** Before proposing any schema-version change, confirm whether steps 1 and 2 are enough. They appear to need no contract field change: `allowedValues` stays optional for string facts that no policy condition references.
- **Non-goals:** no case-insensitive or fuzzy matching, no lowercase conversion in the evaluator, no value normalization that rewrites Claude's rules, no domain inferred from rule literals, no change to number or boolean fact semantics unless this item finds the same concrete unsafe path, and no contract change during Milestone 0.
- **Depends on:** ARCH-P1-003 (baseline first). D-2 is resolved.
- **Migration:** every saved model that compares a string fact without `allowedValues` stops reaching `ready`. On the recordings that means A1, A2, `live-e2e-A1` and the legacy-goal recording, which use `transfer_status` or `transfer_type`. A3 uses only boolean facts and is unaffected. This is the intended result of D-2, not a regression. Accept it through a reviewed edit to `expected-outcomes.json`, never by changing a recording. `recordedSonnetBundle`, `tests/fixtures/p0.ts`, `src/ui/fixtures/demoArtifacts.ts` and the contract fixtures already declare `allowedValues` for these facts, so check that their literals are members.
- **Required tests:**
  - Rule rejected for a missing or empty `allowedValues` on a referenced string fact.
  - Rule rejected for a non-member literal under `eq`, `neq`, `in` and `not_in`, nested in `all`, `any` and `not`, and inside `requirement`.
  - `allowedValues` stays optional for a string fact that no condition references.
  - A user value outside the set gives a typed review result in every provider, and is proven not to act as a non-match, using a negated comparison.
  - The evaluator contains no case conversion.
  - The UI renders a selection, and never free text, for a decision-bearing string fact.
  - Stage 1 equivalents, and regressions for P1, P2, N5b, N9 and N10.
- **Acceptance criteria:**
  - P1, P2, N5b and N10 no longer give `ready`.
  - Every rejection and review result is structured, and names the fact.
  - No string outside a declared set, in a rule or in user state, can contribute to `ready`.
  - Canonical values are matched exactly, with no implicit case conversion.
  - A model whose complete value set cannot be established requires review.
  - No decision-bearing string fact can be entered as free text.
  - The change to A1, A2, `live-e2e-A1` and legacy-goal outcomes is recorded as a reviewed edit, and A3 outcomes are unchanged.
  - Any schema-version change is justified by a concrete gap in steps 1 and 2.
- **Scope:** M.
- **Fix risk:** medium. Recorded A1 cannot reach `ready` until a new Live extraction declares value sets.
- **Schema change:** none expected. New validation meaning, documented in `ARCHITECTURE.md`.
- **Saved artifacts:** files unchanged and readable. Outcomes change as described under Migration.
- **Paid validation:** yes. Confirm that Live Stage 1 declares closed sets, and that A1 can reach `ready` again.

### ARCH-P0-002: Restrictive rules can be omitted, narrowed or inverted without detection

- **Priority and category:** P0, correctness defect.
- **Status:** confirmed. Covers reported item 3 and extends it. `ARCHITECTURE.md:171,849` documents paraphrase as an accepted false-negative. This plan recommends no longer accepting that, because the gap is wider than paraphrase.
- **Evidence:**
  - `src/extractor/semantic-audit.ts:629` audits only `permit` rules.
  - `src/extractor/semantic-audit.ts:438-439,507-510` treats a qualifier as represented when a related non-permit rule exists. It does not confirm that rule's condition matches the text.
  - `src/extractor/staged.ts:334-336` rejects only a literal `always` requirement.
  - Probes P3b, P3c, N1c, N2b, N3.
- **Failure scenarios:**
  - N2b, saved A3: remove `rule_require_first_noticed_date` with `first_noticed_date_supplied=false`. Audit clear, `ready`. The unmodified model gives `blocked: REQUIREMENT_FAILED`. Removing `rule_require_identify_transfer` behaves the same way.
  - N3, saved A3: rewrite every requirement as `X OR NOT X`. `ready`.
  - N1c, synthetic: a general permit and "Instant transfers cannot be canceled." The prohibition is narrowed to an impossible value, or inverted to `type neq instant`. `ready` for an instant user. The audit stays clear because a cited prohibition exists.
  - P3b, P3c: "Instant payments are final and irreversible" is omitted. `ready`.
- **What held:** on saved A1, the permit's own qualifiers masked the narrowing (N1a), and dropping them was caught (N1b). Removing any A1 prohibition was caught. Verbatim omission and verbatim mis-mapping were caught (P3a, P4).
- **Impact:** the highest-consequence class, because it silently loses a restriction. Protection currently depends on Claude being complete and on how the source happens to be worded.
- **Root cause:** deterministic checks prove that rules are grounded. Nothing proves that the rule set covers the source.
- **Affected:** `src/extractor/semantic-audit.ts`, `src/extractor/staged.ts`, `src/collector/observe.ts` and `src/contracts/snapshot.ts` (for required-control capture), `src/evidence/validate.ts`. Audit output contract.
- **Recommended direction,** in increasing cost:
  1. **Check rule content, not rule presence.** A restrictive rule represents a sentence only if its condition mentions a matching fact in the right polarity. Reject contradictory or unsatisfiable conditions, using the domains from P0-001. N1c's impossible value is then caught by P0-001 itself.
  2. **Audit prohibitions and requirements.** Add a source-side inventory: for the selected scope, list sentences carrying restriction or obligation signals, and require each to map to a cited rule or an explicit exclusion.
  3. **Use form structure.** The collector does not capture `required` today (no match in `src/collector/observe.ts` or `src/contracts/snapshot.ts`). Capture it, then require a `require_condition` or review finding for every required control on a route's form. This addresses N2b directly.
  4. **Detect semantically empty requirements.** Do not flag `ANY(x eq true, x eq false)`: saved A3 uses this deliberately to require that the fact be answered, and it evaluates `unknown` until then.
  5. **Optional, owner decision D-3:** an independent paid completeness pass whose output can only add review findings.
- **Non-goals:** not proving natural-language entailment, no fuzzy quote matching, no auto-repair of rules, no audit authority to grant permission.
- **Depends on:** ARCH-P0-001, ARCH-P1-003. Decision D-3.
- **Migration:** any change to audit output invalidates the recorded bundle. `src/ui/adapters/recordedExtractionProvider.ts:155-160` compares audit hashes and throws `ARTIFACT_STALE`. Regenerate the bundle in the same change.
- **Required tests:** N1c, N2b, N3, P3b and P3c as regressions. A precision set over saved A1, A2 and A3 asserting no new false findings. A test that the `ANY(x, x)` answer requirement is allowed. Collector test for `required` capture.
- **Acceptance criteria:**
  - N1c, N2b and N3 no longer give `ready`.
  - Findings on saved A1 and A3 do not increase, or each new one is justified and recorded.
  - `ARCHITECTURE.md` states the new guarantee and its remaining limits precisely.
- **Scope:** L.
- **Fix risk:** high. Heuristics can create false findings that send safe routes to review. Measure precision on recordings before enabling each rule.
- **Schema change:** audit result change, plus a `SiteSnapshot` change if `required` is captured. Group with P2-001.
- **Saved artifacts:** models replay, but outcomes may change. Snapshot hash recipes change only if capture changes, and then saved snapshots must be read as v1.
- **Paid validation:** yes, for recall on Live output (U-6).

### ARCH-P0-003: A stale `ready` remains visible after a fact edit

- **Priority and category:** P0, correctness defect in presentation.
- **Status:** confirmed. Covers reported item 4.
- **Evidence:**
  - `src/ui/App.tsx:234-240` sets `isDirty` only.
  - `src/ui/App.tsx:531-532` renders `SafeRoutePanel` and `DecisionIntelligencePanel` without it.
  - `isDirty` reaches only `UserStatePanel` (`src/ui/App.tsx:488`, `src/ui/components/UserStatePanel.tsx:112`).
  - In the audit's Chromium run on this commit, All Facts changed to Instant still showed "Safe route found" and the step until Replan.
  - Guided mode is not affected, because `answerGuidedFact` replans immediately (`src/ui/App.tsx:338-347`).
- **Failure scenario:** a user changes a fact in All Facts, sees the green result beside the new value, and acts on it.
- **Impact:** the UI shows a result that contradicts the user's stated facts. Engine output is correct, but the screen is not.
- **Root cause:** the view model has one `analysis`, with no notion that it was computed from different facts than those displayed.
- **Affected:** `src/ui/App.tsx`, `src/ui/components/SafeRoutePanel.tsx`, `src/ui/components/DecisionIntelligencePanel.tsx`, `src/ui/components/PlanComparison.tsx`.
- **Recommended direction:** replan automatically on each fact change using the existing pure path. The recommended option is that this replaces the Replan button, or debounces into it. If an explicit button stays, withdraw the route: replace `SafeRoutePanel` content with an "Out of date, replan to continue" state whenever `isDirty` is true. Compare `hashCanonical(workspace.userState.facts)` with the analysis facts instead of relying on a flag.
- **Non-goals:** no server calls, no change to engine behavior.
- **Depends on:** none.
- **Migration:** none.
- **Required tests:** UI test that after a fact change no ready step is visible until the new plan exists. Same in each mode. Test that reverting the fact restores the state.
- **Acceptance criteria:** at no moment does the route panel show a `ready` computed from facts other than those on screen.
- **Scope:** S.
- **Fix risk:** low.
- **Schema change:** no.
- **Saved artifacts:** compatible.
- **Paid validation:** no.

### ARCH-P0-004: Weakly grounded goals reach paid extraction, and output is never checked against the goal

- **Priority and category:** P0, correctness defect and cost leak.
- **Status:** partial. Reported item 2 is confirmed: unsupported goals pass grounding. Claude's response to such a goal is unconfirmed (U-1).
- **Evidence:**
  - `src/extractor/source-selection.ts:510-512` keeps candidates with any `labelDistinctive`, `mentionWeight` or `overlap`.
  - `src/extractor/source-selection.ts:533-537` counts a page mention as grounding.
  - `src/extractor/source-selection.ts:574` returns the top action label as the scope.
  - Goal scope is not checked after Stage 2. `src/extractor/staged.ts:465-467` confirms only that goal actions exist.
  - `ProcedureModel` has no goal field. `goalSummary` is free text from Claude and is not displayed.
  - Probes P9 and N7.
- **Failure scenarios:**
  - "Open a new savings account" scopes to "Submit mistaken transfer report", coverage `complete`.
  - "Apply for a mortgage" scopes to "Cancel transfer", coverage `complete`.
  - N7: saved A1 DTOs replayed through `extractProcedure` for the mortgage goal returned `ok: true`, with `goalActions=proc_cancel_transfer`. Nothing rejected a cancellation model for a mortgage goal.
  - The second goal in N7 failed only because the reused DTO cited a page outside that catalog. That is not a defense.
- **What held:** "How do I bake bread?", "dispute a charge", "transfer", injection-style text and explicit ambiguity all fail before transport.
- **Impact:** real money spent on a question the portal cannot answer, and a possible confident answer to a question nobody asked.
- **Root cause:** grounding measures overlap with page text, not whether a site action can satisfy the goal. Scope is an input to retrieval, not an invariant on output.
- **Affected:** `src/extractor/source-selection.ts`, `src/extractor/staged.ts`, `src/orchestration/live-extraction-pipeline.ts`, `src/orchestration/live-extraction-contract.ts`, `src/ui/components/SafeRoutePanel.tsx`.
- **Recommended direction:**
  1. Require direct support between goal and action label, as `directlySupportedPurposeTokens` (`src/extractor/source-selection.ts:556-560`) already computes for the uncertainty path. Treat page mention as ranking only, never as grounding.
  2. Add a post-model conformance check: every goal action must bind to the scoped primary purpose or a declared alternative. A mismatch returns a typed failure, or `review_required`.
  3. Add a stable `primaryActionPurpose` and resulting goal action to the artifact, and display the interpreted purpose in the UI so that a misread goal is visible.
  4. Build a labeled goal corpus for Northstar, positive and negative, and test it as data.
- **Non-goals:** no LLM-based intent classifier in front of grounding, no fixed list of allowed goals, no change to server ownership of the portal.
- **Depends on:** ARCH-P1-003. Pairs with P2-006.
- **Migration:** the three supported goals must keep their scopes. The legacy goal path is handled by P2-003.
- **Required tests:** the corpus above, covering every goal in P9. N7 as a regression expecting failure. An integration test showing zero transport calls for each negative goal.
- **Acceptance criteria:**
  - Savings and mortgage goals fail with `NO_GROUNDED_WEBSITE_ACTION` and zero transport calls.
  - A1, A2, A3 and the legacy goal still scope correctly.
  - A model whose goal action differs from the scope cannot reach `ready`.
- **Scope:** M.
- **Fix risk:** medium. Stricter grounding may reject reasonable phrasing such as "I want my money back". Grow the corpus before tightening.
- **Schema change:** additive artifact field, with a Live artifact contract version change.
- **Saved artifacts:** old artifacts lack the field and need a v1 reader, or tests that set it from the known scope.
- **Paid validation:** yes, for U-1.

### ARCH-P0-005: Verified fixture and saved replay bypass the Semantic Audit

- **Priority and category:** P0, trust-boundary inconsistency.
- **Status:** confirmed. Reported item 6 is partially confirmed, because the recorded UI path is not affected.

| Path | Audit? | Reference |
|---|---|---|
| Live and offline mock UI | Yes, recomputed | `src/ui/adapters/liveArtifactVerification.ts:89-98` |
| Recorded UI | Yes, recomputed and compared | `src/ui/adapters/recordedExtractionProvider.ts:151-160` |
| Verified fixture UI | **No** | `src/ui/adapters/fixtureDemoProvider.ts:95,118-121` |
| `scripts/replay-saved-stage2.ts` | **No** | `scripts/replay-saved-stage2.ts:132` |

- **Evidence:** in `verified_fixture` mode, default scenario, without the audit: evidence `valid`, plan `ready`, 2 steps. Applying the audit to the same model: finding `UNMODELED_EXCEPTION` on `rule_cancelpermit1`, evidence `degraded`, plan `review_required`, 0 steps. For the replay script, `completed_not_self_initiated` changes from `review_required` to `blocked` once audited. No false `ready` appeared there.
- **Failure scenario:** a viewer sees "Verified fixture" with "Safe route found", on a model the production pipeline would send to review.
- **Impact:** the most trusted-sounding mode is the least checked, and its demonstration overstates what the pipeline allows.
- **Root cause:** each provider composes the trust sequence by hand, so a step can be left out unnoticed.
- **Affected:** `src/ui/adapters/fixtureDemoProvider.ts`, `src/ui/fixtures/demoArtifacts.ts`, `scripts/replay-saved-stage2.ts`, and tests relying on fixture `ready`.
- **Recommended direction:** run the audit in both paths now, as a small direct fix. Then correct the fixture model so that it represents the restriction honestly and earns `ready`, rather than suppressing the finding. P2-002 later makes omission structurally impossible.
- **Non-goals:** no audit-bypass flag, no silent suppression of the finding, no change to the label instead of the behavior.
- **Depends on:** ARCH-P1-003. Decision D-7.
- **Migration:** fixture and provider tests change with the model. The saved `validated-offline-demo` scenarios keep their stored values, so compare recomputed results only.
- **Required tests:** a test iterating every provider and asserting that audit findings reach the validator. Fixture regression covering the `ready` scenario. Replay script test.
- **Acceptance criteria:** every path giving a plan to a user or artifact runs the audit, and "Verified fixture" reaches `ready` with zero audit findings.
- **Scope:** S.
- **Fix risk:** low to medium, because fixture changes touch many UI tests.
- **Schema change:** no.
- **Saved artifacts:** unchanged. Fixtures are source-controlled and change intentionally.
- **Paid validation:** no.

### ARCH-P0-006: Action bindings have no purpose or kind check

- **Priority and category:** P0, correctness defect.
- **Status:** confirmed.
- **Evidence:**
  - `src/evidence/validate.ts:177-215` checks existence, origin, visibility and enablement only.
  - `src/extractor/staged.ts:454-456` checks only catalog membership.
  - `ARCHITECTURE.md:185` requires a "supported kind", which the validator does not enforce.
  - Probe P5.
- **Failure scenario:** P5: procedure action "Cancel transfer" is bound to observed control "Delete my account". Audit clear, evidence valid, `ready`. The step shows the true label `Delete my account` (`src/ui/components/SafeRoutePanel.tsx:62-69`), and the product is guidance-only, which limits harm.
- **Impact:** a route can direct the user to an unrelated, possibly destructive control while reporting it as verified. The saved `live-e2e-A1` also bound `proc_open_transfer_details` to the help link "Canceling a transfer", showing that loose binding happens in practice.
- **Root cause:** "observed" is treated as sufficient. The label Claude writes and the label the site shows are never compared.
- **Affected:** `src/evidence/validate.ts`, `src/extractor/semantic-audit.ts`, `src/contracts/results.ts`.
- **Recommended direction:** add a deterministic binding check. Compare distinctive tokens of `ProcedureAction.label` and purpose with `WebsiteAction.label`, reusing tokenization from the audit, and raise a review finding on no overlap. Enforce kind compatibility, for example `navigate` needs a link or reversible control. Allow navigation prerequisites through target-page matching, because `e6fc17e` separated access navigation deliberately.
- **Non-goals:** no semantic similarity model, no rebinding, no auto-correction of IDs.
- **Depends on:** ARCH-P1-003.
- **Migration:** check saved A1, A2 and A3 bindings first. Saved A1 and A3 labels appear compatible, and the check must be confirmed against them.
- **Required tests:** P5 regression, kind matrix, navigation prerequisite cases, saved-model precision test.
- **Acceptance criteria:** P5 gives `review_required`. The binding check adds no finding to saved A1 or A3. Their plan statuses stay as `expected-outcomes.json` records them, after any D-2 change from ARCH-P0-001.
- **Scope:** M.
- **Fix risk:** medium. Legitimate rewording may be flagged, and that errs toward review.
- **Schema change:** none required, if the existing `SEMANTIC_REVIEW_REQUIRED` issue is reused.
- **Saved artifacts:** compatible if precision holds. The recorded bundle must be rebuilt if audit output changes.
- **Paid validation:** covered by ARCH-P1-001.

### ARCH-P0-007: Citation acceptance is weaker than documented

- **Priority and category:** P0, evidence defect. The likelihood is lower than P0-001 to P0-004, and the fix is small.
- **Status:** confirmed.
- **Evidence:**
  - `src/evidence/validate.ts:272-273` accepts any non-empty substring.
  - `src/extractor/staged.ts:380-383` does the same at Stage 1.
  - `src/evidence/validate.ts:285` marks a rule valid if any one citation binds.
  - `src/ui/viewModel.ts:495-503` displays every citation, including failed ones.
  - Probes N4, P6.
- **Failure scenarios:**
  - N4: on saved A3, the permit's excerpt is replaced with `a`. No evidence issues, plan `ready`. The user is shown "a" as policy evidence.
  - P6: one valid and one fabricated citation. The rule stays valid, evidence is `degraded`, plan `ready`, and the fabricated excerpt is displayed beside the valid one. Live Stage 1 blocks this input, so it needs a non-Live path.
- **Impact:** "exact evidence" is the product's central claim, and the current check can be met without meaningful evidence.
- **Root cause:** provenance is defined as substring existence, with no minimum information content.
- **Affected:** `src/evidence/validate.ts`, `src/extractor/staged.ts`, `src/ui/viewModel.ts`.
- **Recommended direction:**
  1. Require a citation to contain a meaningful unit, such as a minimum word count or a full sentence, with one shared rule in both validators.
  2. Reject a rule when any of its citations fails, or at least treat it as `needsReview`. Recommended: reject, matching fail-closed.
  3. Never display a citation that failed validation as supporting evidence.
- **Non-goals:** no fuzzy matching, no semantic relevance scoring.
- **Depends on:** ARCH-P1-003.
- **Migration:** check every saved excerpt against the new minimum before choosing its value.
- **Required tests:** N4 and P6 regressions, boundary tests at the minimum, a UI test that failed citations are not displayed.
- **Acceptance criteria:** N4 and P6 do not give `ready`, and every displayed citation passed validation.
- **Scope:** S.
- **Fix risk:** low to medium. Very short real policy sentences need checking.
- **Schema change:** no.
- **Saved artifacts:** expected compatible, to be confirmed by the check above.
- **Paid validation:** covered by ARCH-P1-001.

---

## 5. Confirmed P1 findings

### ARCH-P1-001: No post-fix Live pass through the server path

- **Priority and category:** P1, Live reliability.
- **Status:** confirmed. Covers reported item 8.
- **Evidence:**
  - Every saved run used `http://127.0.0.1:5280/dashboard`.
  - `src/orchestration/live-extraction-pipeline.ts:84-92` accepts only port 5180, so these runs cannot have used this path.
  - No success postdates `831c284` (section 2).
  - The A3 rerun's raw outcome is `PROCEDURE_SCHEMA_INVALID`. The valid five-state A3 matrix exists only through offline replay.
  - A2 predates `90e78f9`, still contains three `user_task` preparation actions, and all of them fail closed.
- **Failure scenario:** the first real user run fails on TLS, timing, or a contract difference that replay cannot show.
- **Impact:** the claim "Live works" currently has no evidence for the shipped configuration.
- **Root cause:** validation used a separate harness, and it was not re-run after late fixes.
- **Affected:** `src/server/`, `src/orchestration/`, `src/extractor/`, `src/ui/adapters/liveExtractionProvider.ts`.
- **Recommended direction:** run the plan in section 15 once through the D-10 harness, after the code it validates has stopped changing.
- **Non-goals:** not a reliability study. Not a broadening of sites or goals. No run through any other harness.
- **Depends on:** Milestones 0 to 4, ARCH-P1-007, ARCH-P1-008, and fresh owner authorization given at the time of the run (D-10).
- **Migration:** new sanitized recordings join the replay set. Existing files stay untouched.
- **Required tests:** recordings from this run are added to the replay regression set.
- **Acceptance criteria:** see section 15.
- **Scope:** M.
- **Fix risk:** low to the code. The risk is cost.
- **Schema change:** no.
- **Saved artifacts:** retained as history.
- **Paid validation:** yes. This item is the paid validation.

### ARCH-P1-002: Live runs cannot be reproduced from the repository

- **Priority and category:** P1, reproducibility.
- **Status:** confirmed. Direction set by D-10.
- **Evidence:**
  - `scripts/live-extraction.ts:19,492` fixes the legacy goal.
  - `scripts/live-extraction.ts:474-485` and `scripts/resume-stage2.ts:71` call collection, transport and extraction directly, so neither exercises server validation or the job manager.
  - The owner confirms that the historical A1 to A3 harness was not retained as a durable repository file. A search also finds none.
  - Saved records state `nodeUseSystemCa: true` (absent on `live-e2e-A1`), while `NODE_USE_SYSTEM_CA` appears nowhere in the repository.
  - `.env.example:4` and `README.md:130` name `claude-sonnet-4-5`, while runs used `claude-sonnet-5-5`.
  - `LIVE_EXTRACTION_MODE` is listed under Live setup (`README.md:133`) but is read only by `scripts/live-extraction.ts:94`, not the server.
  - `vite.ui.config.ts` sets `DEFAULT_EXECUTION_POLICY = "live"`, so an unset environment variable selects the paid mode. The README's offline steps depend on remembering to set it.
- **Failure scenario:** a developer follows the README and gets a certificate failure or a different model from the one validated, with no record of the working setup. Separately, a developer who forgets the policy variable while `dev:server` is running starts a paid run from what they believed was offline mode. The page label does show "Live website analysis".
- **Impact:** Live behavior cannot be reproduced or compared.
- **Root cause:** run configuration lived in an external harness and shell environment.
- **Affected:** a new `scripts/` harness, `package.json`, `scripts/live-extraction.ts`, `scripts/resume-stage2.ts`, `src/orchestration/live-extraction-pipeline.ts`, `src/server/live-extraction-server.ts`, `.env.example`, `README.md`, `docs/live-extraction-local-development.md`, `vite.ui.config.ts`.
- **Recommended direction (D-10):**
  1. **Do not reconstruct the historical harness.** Build a new one against the production path:

     ```text
     UI-equivalent request
     -> server validation
     -> job manager
     -> collector
     -> goal-scoped extraction
     -> canonical conversion
     -> Semantic Audit
     -> Evidence Validation
     -> evaluator and planner
     ```

  2. **Reuse production entry points.** Build a `LiveExtractionJobManager` around `createLiveExtractionRunner`, pass it to `createLiveExtractionServer`, and send real loopback HTTP requests to the start and poll routes with the same schema and Origin as the UI. The runner already accepts a `createTransport` dependency, so limits can wrap the real transport without copying any extraction code.
  3. **Finish with the shared trust sequence.** The server stops at the artifact, and evaluation and planning happen in browser providers today. The harness must call the shared module from ARCH-P2-002, not its own copy.
  4. **Keep paid execution explicitly opt-in.** Require a dedicated command plus an explicit confirmation argument naming the goal set and cost cap. It is never part of `npm test`, and an absent or mismatched confirmation exits before any request.
  5. **Enforce limits in code,** and stop before the request that would break one:
     - model on an explicit allowlist;
     - one job at a time, two Claude requests per job, and a total request cap per invocation;
     - zero retries at SDK, extractor and harness level;
     - a cost cap checked before each request, using the worst case for its `max_tokens`.
  6. **Save sanitized, uniquely named artifacts.** Use the D-1 sanitizer. Create files with an exclusive flag, so that a name collision fails rather than overwrites.
  7. **Record the whole run:** commit, exact request configuration, TLS mode (never a certificate or key), prompt and schema hashes, token usage, source selection, normalizations, audit, evidence, planner outcomes for each required fact state, and elapsed time.
  8. **Close the bypasses.** Retire `test:live-extract`. `scripts/resume-stage2.ts` must either move under the same limits or stop being a paid entry point.
  9. **Fix the setup around it.** Document TLS, keep certificate verification on, and make `offline_mock` the default execution policy, so that the paid mode requires an explicit choice.
- **Non-goals:** no parallel extraction pipeline. No reconstruction of the old harness from memory. Never disable TLS verification. No new runtime dependency. No key material in artifacts. No production-only code paths added for the harness beyond the dependency seams already present and the debug sink from ARCH-P1-005.
- **Depends on:** ARCH-P1-003 (sanitizer), ARCH-P1-005 (run record seam), ARCH-P2-002 (shared trust sequence).
- **Migration:** `test:live-extract` is removed. Historical recordings are never regenerated or overwritten. Their manifest states that they came from a harness that no longer exists.
- **Required tests,** all offline with a mocked transport:
  - the full path runs through the real HTTP server, job manager and shared trust sequence, proven by a request rejected at server validation;
  - each limit stops a run before the offending request: model, request count, retry, cost;
  - missing confirmation makes zero transport calls;
  - an existing output name is not overwritten;
  - success and failure both produce complete, sanitized records;
  - an import-boundary test proves that the harness does not import extraction internals;
  - a scan proves that records contain no secrets.
- **Acceptance criteria:**
  - A mocked run produces a complete record for each of A1, A2 and A3, and for one failure.
  - The harness holds no extraction, audit, validation or planning logic of its own.
  - The offline suite covers the harness and makes no network call beyond loopback.
  - A new developer can follow the documented steps without undocumented environment variables.
- **Scope:** L.
- **Fix risk:** low to medium. The main risk is a limit that fails open, which the required tests cover.
- **Schema change:** new recording format, versioned from the start. No product contract change.
- **Saved artifacts:** untouched. Old records stay readable through their existing format.
- **Paid validation:** none for this item. First used in ARCH-P1-001, under the authorization rule in section 15.

### ARCH-P1-003: Recordings are untracked and their tests silently skip

- **Priority and category:** P1, test integrity.
- **Status:** confirmed. Covers reported item 7. Direction set by D-1.
- **Evidence:**
  - `it.runIf(existsSync(...))` gates: `tests/extractor/live-a3-canonical-id.test.ts:63,242,265`, `tests/extractor/live-information-requirements.test.ts:248,383`, `tests/extractor/live-a1-action-closure.test.ts:47`, `tests/extractor/semantic-audit.test.ts:257,289,318`, `tests/extractor/resume-stage2.test.ts:81`. There is also `tests/collector/collect.test.ts:252`, gated on `COLLECTOR_TEST_URL`.
  - Clean export: 10 skipped, where this checkout skips 4.
  - The three `semantic-audit` tests cannot run anywhere today.
  - Tests read five untracked recordings, not three: A1, A2, the A3 rerun, the earlier A3 run (`tests/extractor/live-information-requirements.test.ts:18`) and `live-e2e-A1` (`tests/extractor/live-a1-action-closure.test.ts:21`).
  - `.gitignore` does not ignore `artifacts/`, while `ARCHITECTURE.md:761` says it does.
  - `build:ui` calls `build:recorded`, which rewrites tracked `src/ui/generated/recordedSonnetBundle.ts` with different line endings.
- **Failure scenario:** a change breaks A3 replay, and CI on a clean checkout stays green because the test skipped. The product's strongest regressions protect nothing.
- **Impact:** every P0 change above risks silent regression until this is fixed. This is why it comes first.
- **Root cause:** recordings were treated as local files, while tests were written to tolerate their absence.
- **Affected:** `tests/extractor/*`, a new `tests/fixtures/recorded/`, a new sanitizer in `scripts/`, `.gitignore`, `scripts/build-recorded-extraction-bundle.ts`, `ARCHITECTURE.md`.
- **Recommended direction (D-1):**
  1. Write a deterministic sanitizer that reads the six recordings and produces new copies under `tests/fixtures/recorded/`, following section 13. It opens originals read-only, and running it twice gives byte-identical output.
  2. Commit the copies with a provenance manifest (section 13).
  3. Replace `runIf` with direct loading from the committed fixtures, so a missing file fails the test. `live-extraction-debug.json` is already tracked, so its gate can simply go.
  4. Resolve the recording the three `semantic-audit` tests needed. It was found untracked in the `slayer-recorded-sonnet` worktree, so it is restored as a sixth sanitized fixture. The tests now read it with their assertions unchanged, which is equal coverage. Nothing was repointed or removed.
  5. Keep `COLLECTOR_TEST_URL` as the only environment gate, and print its reason.
  6. Make `build:recorded` line-ending stable.
- **Non-goals:** no modification or overwriting of the original recordings. No deletion of untracked files. No hand edits to recorded DTOs. No `.env` data or secrets. No synthetic data mixed into the recorded directory. No audit or validator change in this milestone.
- **Depends on:** none. D-1 is resolved.
- **Migration:**
  - The six recordings showed no local path and no secret-looking field. `live-e2e-A1` has a boolean `workspaceHeaderConfigured`, and the legacy-goal recording has `workspaceConfigured` and `environmentSource`. The sanitizer removes all three, and scans every file.
  - The three evaluation artifacts contain a local user path. No test reads them, so they are not fixture inputs.
  - Saved snapshots use port 5280 URLs. These are covered by the hashes D-1 preserves, so they stay.
  - Tests keep reading tracked `artifacts/` files where they already do (`tests/ui/recorded-bundle.test.ts:27-28`).
- **Required tests:**
  - a meta-test that fails if any test file under `tests/` gates on `existsSync`;
  - a manifest test: every listed fixture exists, its checksum matches, and every fixture is listed;
  - a sanitizer determinism test;
  - a preservation test: snapshot hashes, source bindings and DTOs are identical to the source recording, run when the originals are available, with the result stored in the manifest;
  - a fixture scan for local paths, credentials, headers and workspace identifiers;
  - a test that the recorded directory holds no synthetic fixture and each entry states whether it came from a real paid call.
- **Acceptance criteria:**
  - A clean `git archive` export runs the same test count as a full checkout, except the documented collector gate.
  - Removing any committed fixture makes tests fail, rather than skip.
  - Replay of each fixture matches the outcomes in Appendix A.
  - All original recordings still match their baseline checksums.
  - No secret, `.env` value or local path exists in committed fixtures.
  - The fixture set has been reviewed and accepted by the owner before Milestone 1 starts.
- **Scope:** M.
- **Fix risk:** low. The risk is privacy, handled by the scan and by review.
- **Schema change:** no.
- **Saved artifacts:** originals preserved. Sanitized copies become the regression baseline.
- **Paid validation:** no.

### ARCH-P1-004: Collector truncation is invisible to downstream coverage checks

- **Priority and category:** P1, source coverage. Required by the second-site gate (section 9).
- **Status:** confirmed. Covers reported item 14.
- **Evidence:**
  - `src/collector/collect.ts:290` stops at `maxPages`, leaving the queue unread.
  - `src/collector/snapshot.ts:126` stops at block and character caps.
  - `src/collector/snapshot.ts:132` cuts a block mid-text.
  - `src/collector/snapshot.ts:165` stops at the action cap.
  - The `SiteSnapshot` has no completeness field.
  - `src/orchestration/live-extraction-pipeline.ts:460-462` reports `coverage: "complete"` and `limitations: []` once selection succeeds.
  - Probe N11: with `maxBlocksPerPage: 2`, the restriction block vanished, the snapshot carried no marker, and the plan was `ready`.
- **Failure scenario:** on a longer site, a restriction past the cap never reaches Claude or the audit, while the result says coverage is complete.
- **Impact:** not reachable on Northstar today (9 pages, 126 blocks, longest block 404 characters, with limits of 12 pages and 200 blocks per page). The risk rises sharply on any larger site, so a controlled second site must not be enabled until this is done.
- **Root cause:** "coverage" describes selection against the snapshot, not the snapshot against the site.
- **Affected:** `src/collector/collect.ts`, `src/collector/snapshot.ts`, `src/contracts/snapshot.ts`, `src/shared/hashing.ts`, `src/extractor/source-selection.ts`, `src/orchestration/live-extraction-contract.ts`.
- **Recommended direction:** add `collectionCoverage` to the snapshot: complete or truncated, and which limit was reached on which page. Selection treats any truncation as `incomplete`. Never split a block silently.
- **Non-goals:** no larger limits as a substitute, no adaptive crawling.
- **Depends on:** ARCH-P2-001 (same schema batch).
- **Migration:** adding the field changes the `SiteSnapshot.contentHash` preimage, so it needs a new version and a reader for v1 snapshots that treats coverage as unknown.
- **Required tests:** one test per limit, N11 as a regression, and a test that truncation produces `SOURCE_SELECTION_INCOMPLETE` with zero transport calls.
- **Acceptance criteria:** every truncation is recorded, and a truncated snapshot cannot yield `coverage: complete`.
- **Scope:** M.
- **Fix risk:** medium, because of the hash migration.
- **Schema change:** yes.
- **Saved artifacts:** compatible through a v1 reader.
- **Paid validation:** no. Covered by recollection against the portal.

### ARCH-P1-005: Failed paid runs lose their output and diagnostics

- **Priority and category:** P1, diagnostics.
- **Status:** confirmed.
- **Evidence:**
  - `src/orchestration/live-extraction-pipeline.ts:569` uses `onDebugEvent` only for phase changes.
  - `src/orchestration/live-extraction-pipeline.ts:372-449` reduces failures to a code and message, without `outcome.issues`.
  - `LIVE_EXTRACTION_SAVE_DEBUG` exists only in `scripts/live-extraction.ts:21`.
  - `src/orchestration/live-extraction-job-manager.ts:326-330` converts any other error into a generic `INTERNAL_ERROR`.
- **Failure scenario:** a server-path run fails the way the A3 rerun did. That rerun could be repaired and replayed only because a harness saved the DTOs. Through the server, the paid output is gone and the failure must be paid for again.
- **Impact:** paid failures cannot be diagnosed or replayed.
- **Root cause:** diagnostics capture was built into scripts, not orchestration.
- **Affected:** `src/orchestration/live-extraction-pipeline.ts`, `src/orchestration/live-extraction-job-manager.ts`, `src/extractor/types.ts`.
- **Recommended direction:** add an opt-in, server-side, local-only debug sink behind the pipeline's `onDebugEvent`. Write a redacted run record for failures as well as successes. Return the run ID, not the contents, to the client. Map schema failures to typed codes instead of `INTERNAL_ERROR`.
- **Non-goals:** nothing sent to clients beyond the sanitized message. No secrets or headers on disk. No retention service.
- **Depends on:** none.
- **Migration:** additive.
- **Required tests:** with a fake transport returning invalid DTOs, a run record exists and can be replayed. API security tests confirm that no DTO text reaches the client.
- **Acceptance criteria:** with debug enabled, every paid failure leaves a replayable record, and with it disabled, nothing is written.
- **Scope:** M.
- **Fix risk:** low to medium. The risk is a privacy leak, covered by the tests.
- **Schema change:** no public change.
- **Saved artifacts:** compatible.
- **Paid validation:** first used in ARCH-P1-001.

### ARCH-P1-006: Long audit excerpts fail after the paid calls

- **Priority and category:** P1, Live reliability.
- **Status:** confirmed. Covers reported item 17.
- **Evidence:**
  - `src/extractor/semantic-audit.ts:569` stores the full block as the excerpt.
  - `src/orchestration/live-extraction-contract.ts:104` limits excerpts to 1,000 characters.
  - `src/collector/snapshot.ts:132` allows a block up to the page's 30,000-character limit.
  - `src/orchestration/live-extraction-pipeline.ts:576` parses after both Claude calls.
  - Probe N6: a 1,437-character block produced a finding that failed `LiveSemanticAuditFindingSchema`.
- **Failure scenario:** a long policy block triggers a protective finding. The job then fails as `INTERNAL_ERROR` after the paid calls, and the finding is lost.
- **Impact:** fail-closed, but it wastes money and hides the reason. Not reachable on Northstar, where the longest block is 404 characters.
- **Root cause:** the audit's internal excerpt and the persisted contract have different limits.
- **Affected:** `src/extractor/semantic-audit.ts`, `src/orchestration/live-extraction-contract.ts`.
- **Recommended direction:** have the audit store the triggering sentence, bounded deterministically, plus the block ID. Full text remains recoverable from the snapshot.
- **Non-goals:** no increase in the citation limit.
- **Depends on:** none. Do this with P0-002 because both change audit output.
- **Migration:** audit output changes, so rebuild the recorded bundle.
- **Required tests:** N6 regression through the full pipeline with a fake transport.
- **Acceptance criteria:** a long block yields a valid artifact carrying the finding.
- **Scope:** S.
- **Fix risk:** low.
- **Schema change:** no.
- **Saved artifacts:** model replay unaffected. Audit hash comparison needs the rebuilt bundle.
- **Paid validation:** no.

### ARCH-P1-007: Site changes do not invalidate an existing route

- **Priority and category:** P1, stale artifacts. Required by the second-site gate (section 9).
- **Status:** confirmed. Covers reported item 10.
- **Evidence:**
  - `ARCHITECTURE.md:926` requires that changed critical evidence makes a plan stale or invalid.
  - `ARCHITECTURE.md:694` describes pre-action re-observation.
  - Nothing implements either. The only runtime staleness comes from artifact ID and hash mismatches in `src/engine/planner.ts:173-182`.
  - A held Live session replans indefinitely (`src/ui/adapters/liveExtractionProvider.ts:813-822`).
- **Failure scenario:** a policy page changes while the result stays open. Local replans continue to show `ready` against old evidence, with no age indication.
- **Impact:** low on the static Northstar portal. Higher on any controlled site whose content can change.
- **Root cause:** the design had a refresh flow, and P0 scope stopped at guidance only.
- **Affected:** `src/collector/`, `src/orchestration/`, `src/server/`, `src/ui/`.
- **Recommended direction:** add a no-model revalidation use case. Recollect, then compare the cited blocks and bound action fingerprints against the plan. Any difference marks the plan `stale` and withholds steps. Show capture age, and offer revalidation before the user acts. Make maximum age a per-site configuration value, so that controlled sites can differ.
- **Non-goals:** no partial rebinding (P2 in the architecture), no browser action execution, no Claude call in revalidation.
- **Depends on:** ARCH-P2-001, ARCH-P2-005.
- **Migration:** new server route with the same origin and body protections.
- **Required tests:** mutate a portal copy, then assert `stale`. Assert zero transport calls. Assert unrelated page changes behave as specified.
- **Acceptance criteria:** the Experiment 4 expectation in `ARCHITECTURE.md:827-831` passes as an automated test.
- **Scope:** L.
- **Fix risk:** medium.
- **Schema change:** possibly, for a stale reason code. Reason codes are free strings today.
- **Saved artifacts:** compatible.
- **Paid validation:** no.

### ARCH-P1-008: Paid work cannot be cancelled, and idempotency does not survive restart

- **Priority and category:** P1, orchestration.
- **Status:** confirmed. Current behavior is honest and bounded, so this ranks last among P1.
- **Evidence:**
  - `src/extractor/types.ts:30` passes only `timeoutMs`, so there is no abort signal.
  - `src/orchestration/live-extraction-job-manager.ts:314-316` marks a timed-out job failed, while `:333` frees the worker only when the runner settles.
  - All job state is in memory (`:168-173`).
  - `src/ui/App.tsx:361-362` tells the user that the backend job continues.
- **Failure scenario:** the server restarts during a job, and the browser retries the same request ID. No record exists, so a second paid job starts.
- **Impact:** bounded extra cost. Failure is clear to the user, and retries stay closed by default.
- **Root cause:** in-memory state was the correct P0 choice (`ARCHITECTURE.md:118`).
- **Affected:** `src/extractor/anthropic.ts`, `src/orchestration/live-extraction-job-manager.ts`, `src/orchestration/live-extraction-pipeline.ts`.
- **Recommended direction:** pass an `AbortSignal` from job to collector and transport, so that timeout and an explicit cancel release work. Restart idempotency stays in memory, since D-4 adds no unattended use.
- **Non-goals:** no database, queue, multi-worker design or on-disk request ledger.
- **Depends on:** none.
- **Migration:** additive, adding an optional transport parameter.
- **Required tests:** abort during each phase with fake transport and collector. The worker is released, and no later stage runs.
- **Acceptance criteria:** timeout cancels in-flight work, and no call starts after a cancel.
- **Scope:** M.
- **Fix risk:** medium, because cancellation races need care.
- **Schema change:** no.
- **Saved artifacts:** compatible.
- **Paid validation:** optional small check, not required.

---

## 6. P2 maintainability work

### ARCH-P2-001: Evaluation and plan bind by ID or revision, not content hash

- **Priority and category:** P2, contract integrity.
- **Status:** confirmed at the API level. Reported item 5. No current caller reaches it.
- **Evidence:**
  - `src/contracts/results.ts:67-77`: `EvaluationResult` carries a revision and no state hash.
  - `src/engine/planner.ts:179` compares revisions only.
  - `src/contracts/results.ts:101-102`: the plan carries `procedureModelId` and `evidenceResultId`, while `ARCHITECTURE.md:223` says plans bind to hashes.
  - `procedureModelId` comes from model output and is not content-addressed for valid generated IDs.
  - Probe P7: evaluation of state A with the plan for state B at the same revision gave `ready` for a prohibited user.
- **Failure scenario:** a future cache or a new caller reuses an evaluation at the same revision and gets a false `ready`. All three providers recompute today (`src/ui/adapters/liveExtractionProvider.ts:574`, and the recorded and fixture equivalents), so this is not reachable now.
- **Impact:** a latent false-ready path, kept out only by caller discipline.
- **Root cause:** revision was treated as identity.
- **Affected:** `src/contracts/results.ts`, `src/engine/`, every provider, fixtures, `ARCHITECTURE.md`.
- **Recommended direction:** add `userStateHash` to `EvaluationResult`, and `procedureModelHash` and `evidenceResultHash` to the plan. The planner returns `stale` on mismatch. Bundle this with the other contract changes as one schema batch.
- **Non-goals:** no signatures or external attestation.
- **Depends on:** D-5.
- **Migration:** bump `schemaVersion`. Update all fixtures and producers in one change, as `AGENTS.md` requires.
- **Required tests:** P7 regression, and a stale matrix for each binding.
- **Acceptance criteria:** P7 returns `stale`, and each plan can be verified against the exact artifacts.
- **Scope:** M.
- **Fix risk:** medium, because of broad fixture churn.
- **Schema change:** yes.
- **Saved artifacts:** plans and evaluations are recomputed, so saved models remain usable. Saved plan files need a v1 reader, or stay as history.
- **Paid validation:** no.

### ARCH-P2-002: The trust sequence is composed separately per provider, and UI imports break the documented direction

- **Priority and category:** P2, duplicate logic and dependency violation.
- **Status:** confirmed.
- **Evidence:**
  - `#buildAnalysis` appears three times (`src/ui/adapters/fixtureDemoProvider.ts:68`, `recordedExtractionProvider.ts:196`, `liveExtractionProvider.ts:568`).
  - `assertSnapshotHashes` appears twice (`liveArtifactVerification.ts:44`, `recordedExtractionProvider.ts:58`).
  - `validateEvidence` does not recompute page or site hashes (`ARCHITECTURE.md:570`). Probe P8 confirmed that a tampered label passes it. Protection sits in only those two UI functions.
  - `AGENTS.md` allows `ui -> orchestration | decision`. A scan shows `ui -> engine` (3 files), `ui -> evidence` (3), `ui -> extractor` (2), `ui -> shared` (2), and `extractor -> evidence` (2).
- **Failure scenario:** a new provider omits a step, which is exactly how P0-005 occurred.
- **Impact:** safety depends on repeating a sequence by hand.
- **Root cause:** providers grew separately during the hackathon.
- **Affected:** `src/ui/adapters/`, `src/orchestration/`, `scripts/`, `AGENTS.md`, `ARCHITECTURE.md`.
- **Recommended direction:** create one browser-safe module with no Playwright or Node imports, such as `src/orchestration/analysis.ts`, exposing `verifyArtifacts(...)` and `buildAnalysis(...)`. All providers and replay scripts call it. Add an import-boundary test. Decide `extractor -> evidence` by moving audit-independent validation composition to orchestration, or document it.
- **Non-goals:** no change to engine behavior. No moving evaluation to the server unless D-6 says so.
- **Depends on:** ARCH-P0-005, D-6.
- **Migration:** internal refactor. Keep behavior tests green throughout.
- **Required tests:** a shared provider contract test over all providers, and an import-boundary test.
- **Acceptance criteria:** the trust sequence exists in one place, and no UI file imports engine, evidence or extractor directly.
- **Scope:** L.
- **Fix risk:** medium.
- **Schema change:** no.
- **Saved artifacts:** compatible.
- **Paid validation:** no.

### ARCH-P2-003: Domain vocabulary and a legacy goal path sit in generic modules

- **Priority and category:** P2, hidden coupling.
- **Status:** confirmed.
- **Evidence:**
  - `src/orchestration/live-extraction-pipeline.ts:523-529` hardcodes the scope `cancel the transfer` and `request recovery` for one goal string.
  - `src/orchestration/live-extraction-contract.ts:15-16` holds a fixture goal in production.
  - `src/orchestration/live-extraction-pipeline.ts:87,213` hardcodes the port and portal name.
  - `src/extractor/semantic-audit.ts:66,90-92` tunes the audit with `transfer`, `cancellation` and `recovery`.
  - `src/engine/` and `src/evidence/` are clean.
  - `AGENTS.md` "Never hardcode" forbids much of this.
- **Failure scenario:** on another site, audit heuristics behave differently for reasons nobody can see. The legacy goal bypasses the grounding every other goal must pass.
- **Impact:** portability claims are weaker than they look, and tuning to one fixture can hide audit gaps.
- **Root cause:** bounded demo needs reached generic modules.
- **Affected:** the files above and their tests.
- **Recommended direction:** retire the legacy goal branch so that it goes through `deriveObservedGoalScope`, or move it to demo configuration. Make audit vocabulary a declared, documented set of generic English terms. Replace the hardcoded port check with a server-owned allowlist of configured site entries, which holds only Northstar today (D-4). Add a test that greps production modules for fixture terms.
- **Non-goals:** no plug-in system, no broad internationalization, no second site enabled by this item, no client-supplied portal URL.
- **Depends on:** ARCH-P0-004, so that the legacy goal can pass the stricter grounding.
- **Migration:** the default UI goal uses this path (`src/ui/modeState.ts:56`). Confirm that its derived scope stays correct. P9 shows it scoped to Cancel transfer, without the recovery alternative the legacy path adds.
- **Required tests:** vocabulary test, default-goal scope test.
- **Acceptance criteria:** no fixture term in orchestration or engine code, and audit results are unchanged, or changes are recorded.
- **Scope:** M.
- **Fix risk:** medium, because audit precision could shift.
- **Schema change:** no.
- **Saved artifacts:** compatible.
- **Paid validation:** covered by ARCH-P1-001.

### ARCH-P2-004: Unused single-stage extraction surface remains

- **Priority and category:** P2, confusing dead code.
- **Status:** confirmed. Not reachable from the Live path.
- **Evidence:** `src/extractor/prompt.ts:94` exports `buildExtractionRequest`, which has no caller in `src`, `scripts` or `tests`. `EXTRACTION_SYSTEM_PROMPT` (`src/extractor/prompt.ts:12`) is used only there. `COMPACT_EXTRACTION_OUTPUT_SCHEMA` (`src/extractor/output-schema.ts:12,133`) is used only by that function and by `tests/extractor/output-schema.test.ts`. `convertCompactExtraction` is **live**, used by `src/extractor/staged.ts:659`, and must stay.
- **Failure scenario:** a developer edits the wrong prompt and sees no effect.
- **Impact:** `ARCHITECTURE.md` requires exactly one pipeline, and readers can reasonably doubt that.
- **Root cause:** the single-stage path was never removed.
- **Affected:** `src/extractor/prompt.ts`, `src/extractor/output-schema.ts`, `tests/extractor/output-schema.test.ts`.
- **Recommended direction:** remove the request builder, prompt and only-used-there schema exports. Keep compact conversion.
- **Non-goals:** no change to compact DTO conversion.
- **Depends on:** none.
- **Migration:** none. Confirm the extension worktree does not import them.
- **Required tests:** existing suite. Remove tests specific to removed exports.
- **Acceptance criteria:** one request builder per stage, and nothing else.
- **Scope:** S.
- **Fix risk:** low.
- **Schema change:** no.
- **Saved artifacts:** compatible. `artifacts/history` remains readable as JSON.
- **Paid validation:** no.

### ARCH-P2-005: Plan steps lack page, URL and subject identity

- **Priority and category:** P2, contract completeness.
- **Status:** confirmed. Covers reported item 11.
- **Evidence:**
  - `src/engine/planner.ts:142-150` never sets `pageId` or `url`, though `src/contracts/results.ts:84-85` defines them and `ARCHITECTURE.md:232` requires them.
  - `instruction` is Claude-authored description text.
  - In the saved snapshot, A1's control sits on `/transfers/tx-001`, and steps do not name that page or subject.
- **Failure scenario:** with more than one transfer, a route says "Cancel transfer" with no way to tell which one. Today the portal exposes only `tx-001`.
- **Impact:** guidance cannot be followed exactly, and P1-007 has nothing to re-observe against.
- **Root cause:** the planner receives no snapshot, so it cannot resolve location.
- **Affected:** `src/engine/planner.ts`, `src/contracts/results.ts`, `src/ui/viewModel.ts`, `src/ui/components/SafeRoutePanel.tsx`.
- **Recommended direction:** resolve `pageId` and `url` from the snapshot, either by passing a location index into the planner or in the shared composition module, keeping the engine free of I/O. Display them on each step. Treat subject identity as a modeled fact: a route for a specific instance should require a fact naming it.
- **Non-goals:** no navigation or highlighting.
- **Depends on:** none.
- **Migration:** fields already exist as optional, so no version bump is needed unless they become required for browser-backed steps.
- **Required tests:** every browser-backed ready step has a `pageId` and `url` that resolve in the snapshot. UI test.
- **Acceptance criteria:** the `ARCHITECTURE.md:232` promise is met, and the plan is stable under input ordering.
- **Scope:** M.
- **Fix risk:** low to medium.
- **Schema change:** none if optional, otherwise include in the batch.
- **Saved artifacts:** compatible.
- **Paid validation:** no.

### ARCH-P2-006: Goals have no primary or alternative meaning, so ties resolve by ID

- **Priority and category:** P2, contract semantics.
- **Status:** partial. Reported item 15 reproduces on the offline mock, not on saved Live A3, which has a single goal action.
- **Evidence:**
  - `src/decision/index.ts:245-252` and `src/engine/planner.ts:61-68` end ranking on lexical ID.
  - `src/engine/planner.ts:193` sorts goals, discarding model order.
  - Probe N12: the mock A3 fixture has goals `proc_submit_unauthorized_report` and `proc_submit_mistaken_report`. Empty facts: Decision Intelligence selected "Submit mistaken transfer report" for the unauthorized-transfer goal.
- **Failure scenario:** the reasoning panel explains the wrong action. If two goals are both ready, the selected route depends on alphabetical order rather than the user's purpose. The second case was not reproduced, because the mock's routes are mutually exclusive.
- **Impact:** confusing explanations now, and potentially a wrong route with multi-goal models.
- **Root cause:** `goalActionIds` is an unordered set, while the product treats one purpose as primary.
- **Affected:** `src/contracts/procedure.ts`, `src/engine/planner.ts`, `src/decision/index.ts`, `src/extractor/staged.ts`.
- **Recommended direction:** represent the primary goal action and alternatives explicitly, fed by the conformance result from P0-004. Rank primary before alternatives, and keep lexical order only as a final tie-break.
- **Non-goals:** no learned ranking.
- **Depends on:** ARCH-P0-004.
- **Migration:** add a field in the schema batch. Models without it use existing behavior.
- **Required tests:** N12 regression, and two-ready-goals planner test.
- **Acceptance criteria:** the selected and explained action is the primary goal whenever it is eligible.
- **Scope:** M.
- **Fix risk:** medium, because `ARCHITECTURE.md:670` defines ranking and must change with it.
- **Schema change:** yes.
- **Saved artifacts:** compatible through defaulting.
- **Paid validation:** covered by ARCH-P1-001.

### ARCH-P2-007: Several contract fields are unused, constant or overloaded

- **Priority and category:** P2, contract clarity.
- **Status:** confirmed.
- **Evidence:**

| Field or code | Issue | Reference |
|---|---|---|
| `ProcedureAction.terminal` | Set in conversion, never read by engine or UI | `src/extractor/compact.ts:270` |
| `WebsiteAction.reversible` | Affects crawl and fingerprint, never validation | `src/collector/snapshot.ts:276` |
| `requiresUserConfirmation` | Always `true` | `src/engine/planner.ts:148` |
| `reasonCodes` | `z.array(z.string())`, not an enum | `src/contracts/results.ts:60,75,107` |
| `EVIDENCE_INVALID` | Also emitted for any evaluation `review_required` | `src/engine/planner.ts:186-187` |
| `coverage: "complete"` | Means fit the budget, not complete coverage | `src/orchestration/live-extraction-contract.ts:57-59` |
| `localeCompare` | Locale-dependent ordering, despite `ARCHITECTURE.md:620` forbidding locale-sensitive comparison | `src/engine/evaluator.ts:53`, `src/engine/planner.ts:65-66`, `src/evidence/validate.ts:76`, `src/decision/index.ts:251` |

- **Failure scenario:** a reader takes `requiresUserConfirmation` as a computed safety decision, or plan ordering differs between locales. The ordering effect was not observed (U-4).
- **Impact:** contracts promise more than they deliver.
- **Root cause:** fields designed for later phases were kept without tracking.
- **Affected:** `src/contracts/`, `src/engine/`, `src/evidence/`, `src/decision/`.
- **Recommended direction:** enumerate reason codes. Replace `localeCompare` with code-unit comparison. For each unused field, remove it or give it enforced meaning. Rename the coverage value so that it states what it measures.
- **Non-goals:** no redesign of plan statuses.
- **Depends on:** ARCH-P2-001 (same batch).
- **Migration:** enum and rename changes need the version bump.
- **Required tests:** invalid reason codes rejected, ordering test under a non-English locale.
- **Acceptance criteria:** every public field has a documented, enforced meaning.
- **Scope:** M.
- **Fix risk:** low to medium.
- **Schema change:** yes.
- **Saved artifacts:** compatible through the v1 reader.
- **Paid validation:** no.

### ARCH-P2-008: No automated vertical-slice test exists

- **Priority and category:** P2, test coverage.
- **Status:** confirmed.
- **Evidence:** `tests/e2e/` contains only `live-extraction-scenarios.ts`, a 149-line scenario list. `AGENTS.md` and `ARCHITECTURE.md:932` expect end-to-end commands. No `test:e2e` script exists. `vitest.config.ts:5` uses the `node` environment, so `test:ui` does not render components in a DOM. Browser checks in the audit were manual scripts.
- **Failure scenario:** provider and UI contracts drift while unit tests pass.
- **Impact:** the full user path has no automated protection.
- **Root cause:** the suite was deferred.
- **Affected:** `tests/e2e/`, `package.json`.
- **Recommended direction:** add Playwright tests driving the built UI against the portal and the offline mock API. Cover the three goals, the stale-display case, fixture scenarios and responsive widths.
- **Non-goals:** no paid calls, no cross-browser matrix.
- **Depends on:** ARCH-P1-003.
- **Migration:** none.
- **Required tests:** this item is the test.
- **Acceptance criteria:** `npm.cmd run test:e2e` runs offline from a clean checkout.
- **Scope:** L.
- **Fix risk:** low. Flakiness is the main concern.
- **Schema change:** no.
- **Saved artifacts:** compatible.
- **Paid validation:** no.

### ARCH-P2-009: Documentation describes the hackathon system, not the current one

- **Priority and category:** P2, documentation drift.
- **Status:** confirmed. Covers reported item 18. Section 14 lists the corrections.
- **Failure scenario:** a contributor trusts the stated guarantees and designs against behavior that does not exist.
- **Impact:** `ARCHITECTURE.md` is the governing document, so inaccuracy there misdirects all later work.
- **Root cause:** documents were written for a deadline and not maintained.
- **Affected:** see section 14.
- **Recommended direction:** update each document within the change that alters its subject, then finish with a single reconciliation pass.
- **Non-goals:** no rewrite of history. Keep the runbook and pitch as dated records.
- **Depends on:** ARCH-P1-002, because Live setup text needs the final process.
- **Migration:** none.
- **Required tests:** a link and command check in CI is optional.
- **Acceptance criteria:** every command in the README runs as written, and no document claims a guarantee that the code lacks.
- **Scope:** M.
- **Fix risk:** low.
- **Schema change:** no.
- **Saved artifacts:** not applicable.
- **Paid validation:** no.

---

## 7. P3 polish work

### ARCH-P3-001: Planner warnings are never rendered

- **Priority and category:** P3, UX.
- **Status:** confirmed. Covers reported item 12.
- **Evidence:** `src/engine/planner.ts:201-204` builds warnings. `ARCHITECTURE.md:680` says the output must carry them. A search of `src/ui` (excluding generated data) finds no use.
- **Failure scenario:** a user gets a ready alternative with no sign that their primary route was rejected.
- **Impact:** the user lacks important context, though the route itself remains valid.
- **Root cause:** the UI was built around steps only.
- **Affected:** `src/ui/viewModel.ts`, `src/ui/components/SafeRoutePanel.tsx`.
- **Recommended direction:** render plain-language warnings above the steps, with route labels rather than raw IDs.
- **Non-goals:** no parsing of warning text. Add structured warnings if the UI needs them.
- **Depends on:** none.
- **Migration:** none.
- **Required tests:** UI test with a rejected alternative route.
- **Acceptance criteria:** each non-ready alternative is visible on a ready plan.
- **Scope:** S.
- **Fix risk:** low.
- **Schema change:** no.
- **Saved artifacts:** compatible.
- **Paid validation:** no.

### ARCH-P3-002: Fixture scenarios are unreachable from the UI

- **Priority and category:** P3, UX and demonstration.
- **Status:** confirmed. Covers reported item 13.
- **Evidence:** `src/ui/modeState.ts:65` fixes `dynamic-replanning`. `src/ui/components/ModeSelector.tsx` is not imported by `src/ui/App.tsx`. Scenario `evidence-failure` (`src/ui/fixtures/demoArtifacts.ts:408`, `src/ui/adapters/fixtureDemoProvider.ts:44`) has no way to be selected.
- **Failure scenario:** the fail-closed story, which is a core product claim, cannot be shown in the UI.
- **Impact:** the demonstration is limited, and a component is dead code.
- **Root cause:** the unified UI removed the selector and left the supporting code.
- **Affected:** `src/ui/App.tsx`, `src/ui/modeState.ts`, `src/ui/components/ModeSelector.tsx`.
- **Recommended direction:** offer a scenario control in `verified_fixture` mode only, and delete `ModeSelector` if it stays unused.
- **Non-goals:** no user-facing mode switch in Live mode, consistent with the runbook.
- **Depends on:** ARCH-P0-005.
- **Migration:** none.
- **Required tests:** each scenario reachable and rendering its expected status.
- **Acceptance criteria:** evidence failure can be shown in the UI.
- **Scope:** S.
- **Fix risk:** low.
- **Schema change:** no.
- **Saved artifacts:** compatible.
- **Paid validation:** no.

### ARCH-P3-003: No error boundary, and internal errors reach users verbatim

- **Priority and category:** P3, UX.
- **Status:** partial. Reported item 16 overstated this: the Decision Intelligence error is caught, not uncaught.
- **Evidence:**
  - `src/decision/index.ts:190-194` throws when evaluation has no decisions, as with a binding-stale evaluation (`src/engine/evaluator.ts:31-41`).
  - The throw occurs inside provider `#buildAnalysis`, so `src/ui/App.tsx:286-295,325-329` catches it and shows a banner.
  - A plan stale only on user-state hash keeps its decisions and does not throw.
  - Providers cannot currently produce a binding-stale evaluation.
  - No error boundary exists in `src/ui`.
- **Failure scenario:** a stale state in a future caller shows "No evaluator decision exists for action…" as the message. A separate render error would blank the page. Infinity through a number input was tested at the schema level only: `UserStateSchema` rejects it, and browsers are expected to sanitize overflow input, so that route is unconfirmed (U-5).
- **Impact:** a poor failure experience, not a safety issue.
- **Root cause:** decision inspection assumes current artifacts, and the app has no last-resort boundary.
- **Affected:** `src/decision/index.ts`, `src/ui/App.tsx`, a new boundary component.
- **Recommended direction:** return a typed "no trace available" result for stale input instead of throwing. Add a top-level error boundary that keeps the provenance banner and offers a restart.
- **Non-goals:** no change to the stale plan semantics.
- **Depends on:** none.
- **Migration:** none.
- **Required tests:** DI on a stale evaluation returns the typed result, and a boundary test with a throwing child.
- **Acceptance criteria:** no internal identifiers appear in user messages, and render errors never blank the page.
- **Scope:** S.
- **Fix risk:** low.
- **Schema change:** no.
- **Saved artifacts:** compatible.
- **Paid validation:** no.

### ARCH-P3-004: Degraded evidence and mock provenance are under-explained

- **Priority and category:** P3, UX and honesty of presentation.
- **Status:** confirmed.
- **Evidence:** `evidence.status` is not used by any UI component, while per-rule issues show only in the evidence panel (`src/ui/viewModel.ts:271,415`). A `ready` with `degraded` evidence therefore looks identical to one with `valid` evidence. `src/ui/App.tsx:417` calls hand-authored mock models "sanitized", and `procedure_fixture_*` models in `tests/integration/live-extraction/contract-fixtures.ts` differ from Live models.
- **Failure scenario:** a viewer assumes the offline mock shows what Sonnet produced.
- **Impact:** overstated confidence in the result and its source.
- **Root cause:** provenance text predates hand-authored goal-specific fixtures.
- **Affected:** `src/ui/App.tsx`, `src/ui/components/SafeRoutePanel.tsx`, `src/ui/components/PolicyEvidencePanel.tsx`.
- **Recommended direction:** show a one-line evidence state near the route, explain degraded plainly, and label the mock as hand-authored.
- **Non-goals:** no confidence score.
- **Depends on:** ARCH-P0-007.
- **Migration:** none.
- **Required tests:** UI tests for valid and degraded display, and provenance wording.
- **Acceptance criteria:** evidence state is visible without expanding anything, and the mock is called hand-authored.
- **Scope:** S.
- **Fix risk:** low.
- **Schema change:** no.
- **Saved artifacts:** compatible.
- **Paid validation:** no.

### ARCH-P3-005: Repository hygiene problems

- **Priority and category:** P3, developer ergonomics.
- **Status:** confirmed.
- **Evidence:** tracked files `tatus --short` and `ersAnsarOneDriveDocumentsbureaucracy_slayer`, which are captured git output. `.gitignore` lacks `artifacts/`. Local user paths appear in tracked docs `docs/hackharvard-demo-runbook.md` and `docs/parallel/WORKFLOW.md`. `Untitled` is byte-identical to `.env.example`. 21 worktrees remain. `main` and `master` both exist with identical trees.
- **Failure scenario:** clutter hides real changes, and a stray `git add .` commits artifacts.
- **Impact:** low, but it adds friction to all later work.
- **Root cause:** speed during the hackathon.
- **Affected:** repository root, `.gitignore`, the docs above.
- **Recommended direction:** remove the two junk files, decide the artifact policy, remove local paths from docs, and retire merged worktrees. `Untitled`, `presentation/` and `artifacts/live-*` are removed only on the owner's explicit decision.
- **Non-goals:** no automatic cleanup of untracked files.
- **Depends on:** D-9.
- **Migration:** none.
- **Required tests:** none.
- **Acceptance criteria:** `git ls-files` lists no accidental files, and the branch policy is documented.
- **Scope:** S.
- **Fix risk:** low, if worktrees with unmerged work are preserved.
- **Schema change:** no.
- **Saved artifacts:** untouched.
- **Paid validation:** no.

---

## 8. Unconfirmed findings requiring experiments

| ID | Question | Why it matters | Experiment | Cost |
|---|---|---|---|---|
| U-1 | What does Claude return for an unrelated goal scoped to a real action? | Decides how much P0-004 prevents in practice | One Live run with a negative goal, only if conformance is off. Prefer to prove the gate instead | Paid, optional |
| U-2 | How often does value casing drift? | Sizes P0-001. One observed run is not a rate | Compare domains across runs in section 15 | Included in paid plan |
| U-3 | Can off-screen or ancestor-opacity text reach Claude? | `visible()` checks the element's own style only (`src/collector/observe.ts:9-15`). Possible prompt-injection path, and irrelevant on Northstar | Local Playwright test with a hostile page | Free |
| U-4 | Does `localeCompare` change plan order in practice? | Determinism guarantee | Run planner tests under several locales | Free |
| U-5 | Can a number input crash the app? | `Number()` in `src/ui/components/UserStatePanel.tsx:27`. No A1 to A3 fact is numeric | Browser test with overflow input on a numeric-fact model | Free |
| U-6 | What is real restriction recall on Live output? | Sizes P0-002 and D-3 | Compare extracted rules with a hand-labeled restriction list for Northstar | Included in paid plan |
| U-7 | Does the job finish inside the 180-second deadline through the server? | `LIVE_EXTRACTION_JOB_TIMEOUT_MS` is at `src/orchestration/live-extraction-contract.ts:13`, and saved records do not include total duration | Measured in section 15 | Included in paid plan |
| U-8 | Does TLS work through `dev:server` on the owner's machine without extra settings? | All saved runs recorded system CA use | First step in section 15 | Negligible |

---

## 9. Accepted limitations

These remain accepted for the scope set by D-4. Items marked as gated must be revisited before a second controlled site is enabled.

| Limitation | Reason |
|---|---|
| One worker, one process, in-memory job records | Matches `ARCHITECTURE.md:51-52`, and failure is clear and bounded |
| Closing the browser does not stop backend work | Stated in the UI (`src/ui/App.tsx:361-362`) |
| Origin allowlist on a loopback-only server | Adequate for local use. Not a remote security boundary |
| Fictional portal text is sent to Anthropic | Northstar contains no real data |
| Guidance only, with no action execution | A deliberate safety boundary. `autoExecutable` stays `false` |
| Deterministic checks cannot prove interpretation correct | True by design. P0-002 narrows the gap but cannot close it |
| No authentication, CAPTCHA or arbitrary JavaScript state | Stated non-goals (`ARCHITECTURE.md:44`) |
| Northstar tested on Chromium only | Sufficient at current scope |

### Scope tiers (D-4)

| Tier | Status | Meaning for this plan |
|---|---|---|
| Northstar Mock Bank | Supported now | All priorities in this plan are based on this tier |
| Configured, controlled, allowlisted sites | Intended next scope | Uses the same collector and trust boundaries. Fixes must not block it, and it is enabled only through the gate below |
| One configured public origin (D-11) | Supported for the 6-week experiment only | `https://www.uscis.gov`, server-configured seed URLs, read-only, guidance-only, pinned snapshot. Added by D-11 on 2026-12-07 |
| Arbitrary public websites | Not supported | Not an implicit requirement. A public-site risk is not promoted to P0 unless it also affects a tier above. Unchanged by D-11 |

### Portability constraints on every fix

- No Northstar vocabulary, URL, fact key or action label in new generic code or validation rules.
- Site identity comes from server-owned configuration, never from a client request.
- Limits and audit vocabulary are declared values, not constants tuned to one fixture.
- Test data for a site stays in fixtures, and each new rule needs a case using non-banking vocabulary.

These constraints do not justify extra abstraction. Build for one configured site, without assuming that it is the only one.

### Second-site gate

No second controlled site may be enabled until all of these are true:

- ARCH-P1-004, so that truncation is visible.
- ARCH-P1-007, so that site changes invalidate routes.
- ARCH-P2-003, so that site identity is configured and generic modules are free of Northstar terms.
- ARCH-P0-002 precision and recall have been measured on the new site, not assumed from Northstar.
- U-3 is resolved for that site.

**D-11 and this gate (2026-12-07).** D-11 enables USCIS for a time-boxed experiment before every gate item is closed. The experiment covers the gate as follows. P1-004: D-18, task W4-02. P2-003: server-owned site configuration, task W4-01 (only partially; the legacy Northstar goal path remains). P1-007: not fixed; every run uses one pinned snapshot, so site changes cannot reach a scored result, and results are not served as live guidance. P0-002: measured on USCIS by the experiment itself (tasks W5-01 to W6-02). U-3: D-13 keeps the visibility rule unchanged and does not collect collapsed text. Before USCIS or any other site is enabled beyond the experiment, the full gate applies.
- A labeled goal corpus exists for that site.
- The portability fixture required by `ARCHITECTURE.md:821-825` passes.

### Future phase: public-web support

Public-web support is a separate future architecture phase, outside this plan. It would require at least:

- stronger semantic completeness than the deterministic audit can give;
- prompt-injection defenses for hostile, not merely untrusted, content;
- source-coverage guarantees for sites the project does not control;
- operational controls for cost, rate limits, abuse, retention and legal exposure.

---

## 10. Obsolete or disproven findings

| Claim | Result |
|---|---|
| A3 fails on raw ID `stage2_unauthorized_transfer_report` | **Obsolete.** `831c284` fixed it (`src/extractor/staged.ts:575-607`), and replay succeeds. The fix has not been proven Live (ARCH-P1-001) |
| Stale plans cause an uncaught DI error (item 16) | **Partly disproven.** The throw is real, but `src/ui/App.tsx` catches it. See ARCH-P3-003 |
| All replay paths skip the audit (item 6 as worded) | **Partly disproven.** Recorded UI recomputes it. Only the fixture provider and replay script skip it |
| Removing an A1 prohibition goes undetected | **Not reproducible.** Each removal raised `UNMODELED_EXCEPTION` (P9). The gap is real for other wordings and for A3 requirements (ARCH-P0-002) |
| Verbatim mis-mapped prohibition reaches `ready` | **Not reproducible.** P4 gave `review_required` |
| Rejected or unknown prohibitions allow `ready` | **Not reproducible.** P8 gave review and `needs_information` |
| An old single-stage pipeline is active | **Not reproducible.** Unused code exists (ARCH-P2-004), but the Live path is two-stage |
| Failed replan leaves a false result beside new facts | **Not reproducible.** `failModeReplan` restores facts to match the analysis, and shows an error (`src/ui/modeState.ts:155-173`) |

### Classification of the 18 reported risks

| # | Reported issue | Classification | Plan item | Key reference |
|---|---|---|---|---|
| 1 | Condition values not checked against `allowedValues` | Confirmed | P0-001 | `src/evidence/validate.ts:101-110` |
| 2 | Unsupported goals reach paid extraction | Confirmed | P0-004 | `src/extractor/source-selection.ts:510-512` |
| 3 | Paraphrased restrictions evade the audit | Confirmed, and also a documented limitation (`ARCHITECTURE.md:171`) | P0-002 | `src/extractor/semantic-audit.ts:629` |
| 4 | Stale ready plan stays visible | Confirmed | P0-003 | `src/ui/App.tsx:531` |
| 5 | Evaluation not bound to exact facts | Confirmed, no current caller affected | P2-001 | `src/engine/planner.ts:179` |
| 6 | Fixture and replay skip the audit | Partially confirmed | P0-005 | `src/ui/adapters/fixtureDemoProvider.ts:95` |
| 7 | Live artifact tests silently skip | Confirmed | P1-003 | `tests/extractor/live-a3-canonical-id.test.ts:63` |
| 8 | Live server path not completed since fixes | Confirmed | P1-001 | `src/orchestration/live-extraction-pipeline.ts:87` |
| 9 | Fragile casing, missing enumerations | Confirmed | P0-001 | `src/ui/components/UserStatePanel.tsx:65-79` |
| 10 | Site changes do not invalidate a route | Confirmed | P1-007 | `ARCHITECTURE.md:926` |
| 11 | Steps lack page, URL, subject identity | Confirmed | P2-005 | `src/engine/planner.ts:142-150` |
| 12 | Warnings not rendered | Confirmed | P3-001 | `src/engine/planner.ts:201-204` |
| 13 | Fixture scenarios unreachable | Confirmed | P3-002 | `src/ui/modeState.ts:65` |
| 14 | Truncation not surfaced | Confirmed | P1-004 | `src/collector/snapshot.ts:126-132` |
| 15 | DI selects the wrong action in ties | Partially confirmed | P2-006 | `src/decision/index.ts:245-252` |
| 16 | Stale plans cause uncaught error | Partially confirmed | P3-003 | `src/decision/index.ts:190-194` |
| 17 | Long excerpts fail artifact parsing | Confirmed | P1-006 | `src/orchestration/live-extraction-contract.ts:104` |
| 18 | Docs no longer match the architecture | Confirmed | P2-009 | Section 14 |

No item was classified as obsolete in full.

---

## 11. Dependency-ordered implementation roadmap

The suggested order changes in two ways:

- **A new Milestone 0 comes first.** Audit and validator changes would otherwise lose A1, A2 and A3 protection on clean checkouts, since those tests silently skip. D-1 makes this a reviewed milestone of its own.
- **Paid validation moves to the end of Milestone 5,** so that it runs once on stable code. Contract work is batched in Milestone 2 to avoid several migrations.

Following D-10, the harness in Milestone 4 needs the sanitizer from Milestone 0 and the shared trust sequence from Milestone 2, so ARCH-P1-005 now comes before ARCH-P1-002 inside Milestone 4.

**Hard gates**

| Gate | Rule |
|---|---|
| Milestone 0 to 1 | No audit or validator change starts until the fixture set is reviewed and accepted |
| Milestone 4 to 5 | The mocked harness must pass before any Live work |
| Before ARCH-P1-001 | All earlier milestones pass, then fresh authorization is given. Earlier approvals do not count |

### Milestone 0: Lock the regression baseline

- **Outcome:** a clean checkout runs every A1, A2 and A3 regression from reviewed, sanitized fixtures.
- **Items:** P1-003.
- **Likely affected:** `tests/extractor/*`, `tests/fixtures/recorded/`, a new sanitizer script, `.gitignore`, `scripts/build-recorded-extraction-bundle.ts`.
- **Regression tests:** meta-test forbidding `existsSync` gates, manifest and checksum test, sanitizer determinism test, preservation test, and secret and path scan on fixtures.
- **Exit criteria:** every ARCH-P1-003 acceptance criterion is met, including owner review of the fixture set.
- **Must stay unchanged:** original artifacts, all production behavior, audit and validator code.

### Milestone 1: Eliminate false-ready paths

- **Outcome:** every probe marked as a false `ready` in Appendix A fails closed, except P7, which moves to Milestone 2.
- **Items, in order:** P0-003, P0-001, P0-007, P0-006, P0-002, P1-006.
- **Likely affected:** `src/ui/App.tsx`, `src/evidence/validate.ts`, `src/extractor/staged.ts`, `src/extractor/semantic-audit.ts`, `src/collector/observe.ts`, `src/ui/adapters/recordedExtractionProvider.ts` data.
- **Regression tests:** P1, P2, P3b, P3c, P5, P6, N1c, N2b, N3, N4, N5b, N6, N10.
- **Exit criteria:** those probes are automated and pass. Fixture outcomes are unchanged, or each change is a reviewed edit to the expected-outcomes file (section 13).
- **Must stay unchanged:** committed recorded fixtures, three-valued logic, prohibition dominance, closed-world permission, evaluator semantics, `autoExecutable: false`, exact-match provenance.

### Milestone 2: Unify trust boundaries and contracts

- **Outcome:** one trust sequence, one schema migration.
- **Items:** P0-005, P2-001, P2-007, P2-002.
- **Likely affected:** `src/contracts/`, `src/engine/planner.ts`, `src/ui/adapters/`, `src/orchestration/`, `scripts/replay-saved-stage2.ts`, `src/ui/fixtures/demoArtifacts.ts`, `ARCHITECTURE.md`.
- **Regression tests:** provider contract suite, import-boundary test, P7, tampered-snapshot test, stale matrix.
- **Exit criteria:** no provider builds its own sequence, "Verified fixture" earns `ready` with zero audit findings, and v1 saved models still load.
- **Must stay unchanged:** A1, A2 and A3 results, recorded replay's refusal to run on mismatch.

### Milestone 3: Strengthen goal and source grounding

- **Outcome:** only grounded goals cost money, and output must match the goal.
- **Items:** P0-004, P2-006, P1-004, P2-003.
- **Likely affected:** `src/extractor/source-selection.ts`, `src/extractor/staged.ts`, `src/collector/`, `src/orchestration/`, `src/decision/index.ts`.
- **Regression tests:** goal corpus, N7, N11, N12, zero-transport assertions.
- **Exit criteria:** every negative goal stops before transport, and A1, A2, A3 and the default goal scope correctly.
- **Must stay unchanged:** selection budgets of 9, 80 and 35, ambiguity failure behavior, server ownership of the portal, Northstar as the only enabled site.

### Milestone 4: Make runs reproducible

- **Outcome:** a Live run can be repeated and diagnosed from the repository, through the production path, with enforced limits.
- **Items, in order:** P1-005, P2-004, P1-002.
- **Likely affected:** `scripts/`, `package.json`, `src/orchestration/live-extraction-pipeline.ts`, `src/server/live-extraction-server.ts`, `.env.example`, `docs/live-extraction-local-development.md`, `src/extractor/prompt.ts`, `vite.ui.config.ts`.
- **Regression tests:** all mocked tests listed under ARCH-P1-002, replay of a failed run record, API secrecy tests.
- **Exit criteria:** every ARCH-P1-002 acceptance criterion is met with zero paid calls.
- **Must stay unchanged:** zero default retries, TLS verification, offline default tests, original recordings, server validation rules. No extraction logic in the harness.

### Milestone 5: Harden Live orchestration, then validate

- **Outcome:** Live is proven on final code.
- **Items:** P1-008, P1-007, then P1-001.
- **Likely affected:** `src/extractor/anthropic.ts`, `src/orchestration/`, `src/server/`, `src/ui/`.
- **Regression tests:** abort at each phase, Experiment 4 mutation test, replay of new recordings.
- **Exit criteria:** section 15 passes, with fresh owner authorization recorded before any paid call.
- **Must stay unchanged:** loopback binding, Origin checks, single worker, idempotency binding.

### Milestone 6: Product polish

- **Outcome:** the product explains itself and has automated end-to-end protection.
- **Items:** P2-005, P3-001, P3-002, P3-003, P3-004, P2-008, P2-009, P3-005.
- **Likely affected:** `src/ui/`, `src/engine/planner.ts`, `tests/e2e/`, documentation, repository root.
- **Regression tests:** end-to-end suite, UI tests per item.
- **Exit criteria:** section 16 is satisfied.
- **Must stay unchanged:** no policy logic in React, no user-facing mode switch in Live mode.

P2-005 supports P1-007. If Milestone 5 needs step locations, move P2-005 ahead of it.

---

## 12. Test and verification strategy

| Layer | Purpose | Rule |
|---|---|---|
| Probe regressions | Each Appendix A probe becomes a named test | Written first, as `AGENTS.md` requires for evidence and planning bugs |
| Recorded replay | Saved Claude output through current code | Sanitized files committed, and a missing file fails the test |
| Fixture integrity | Manifest, checksums, sanitizer determinism, secret scan | Run in the default suite |
| Mocked harness | The production path with a fake transport, limits and record output | Run in the default suite, with loopback traffic only |
| Mutation tests | Remove, narrow and invert each rule of saved models | Run for every audit change, and track results as data |
| Precision set | Saved models must not gain false findings | Any new finding needs recorded justification |
| Provider contract suite | Same assertions over every provider | Proves the sequence is shared |
| Goal corpus | Labeled positive and negative goals | Grows with each reported miss |
| Boundary tests | Import direction, fixture terms in production code | Fail on violation |
| End-to-end | Built UI, portal, offline mock | Offline, from a clean checkout |
| Live | Section 15 only | Never part of default commands |

**Run on every change:** `npm.cmd run typecheck`, `npm.cmd test`, `npm.cmd run test:ui`, `npm.cmd run test:live-integration`, `git diff --check`. Run `npm.cmd run build:ui` when UI or recorded data changes, and check for line-ending changes in the generated bundle until P1-003 is complete.

**Do not** add a test that only passes when an optional file exists.

---

## 13. Artifact and migration strategy

**Rules**

1. Original `artifacts/live-*` files are never edited, normalized, moved, overwritten or deleted.
2. Sanitized copies are new files under `tests/fixtures/recorded/`, produced by a deterministic script.
3. `.env` data and secrets are never committed.
4. Real paid recordings stay separate from synthetic fixtures. Only real recordings go in `tests/fixtures/recorded/`.
5. Every recording gets a label: raw Claude output, deterministic normalization, offline replay, synthetic fixture, or Live planner result. These must not be merged.

**Fixture set**

| Source recording | Used by | Real paid call? | Content that exists |
|---|---|---|---|
| `live-a1-prerequisite-repair-…` | `live-a3-canonical-id.test.ts` | Yes | DTOs, canonical model, audit, evidence |
| `live-a2-recovery-…` | `live-a3-canonical-id.test.ts`, `live-information-requirements.test.ts` | Yes | DTOs, canonical model, audit, evidence |
| `live-a3-unauthorized-…` | `live-information-requirements.test.ts` | Yes | DTOs, canonical model, audit, evidence |
| `live-a3-information-rerun-…` | `live-a3-canonical-id.test.ts` | Yes, the run failed | DTOs and conversion failure only |
| `live-e2e-A1-…` | `live-a1-action-closure.test.ts` | Yes, the run failed | DTOs and conversion failure only |
| `live-extraction-sonnet-20261017-133558` | `semantic-audit.test.ts` | Yes | DTOs, canonical model, audit, evidence |

**What the sanitizer does**

| Action | Fields |
|---|---|
| Preserve exactly | Snapshot and its hashes, source bindings, DTOs, normalization diagnostics, canonical models, audit results, evidence, `goal`, `goalScope`, token usage, `recordKind` |
| Keep, because replay or schemas need them | `capturedAt`, `extractedAt`, `checkedAt`. These sit inside preserved snapshots, DTOs, models and evidence. `capturedAt` is outside the hash, but the schema requires it |
| Remove | Local absolute paths, credentials, headers, workspace identifiers including `workspaceHeaderConfigured`, and run timestamps replay does not need: `createdAt`, `runStartedAt`, `runCompletedAt`, `calls[].startedAt`, `calls[].completedAt` |
| Fail the run | Any unrecognized field, or any scan hit it cannot classify. Fields are handled by an explicit list, never a best guess |

**Limits of D-1 against the actual recordings**

- **Unrelated portal data:** nothing inside a snapshot can be removed, because every page, block and action feeds the preserved `contentHash`. Northstar is fictional, so this carries no data risk. Removal applies only outside the snapshot.
- **The two failed runs have no canonical model, audit or evidence result to preserve.** The A3 canonical model comes from deterministic replay of its DTOs. It is stored in `derived/`, labeled as a replay result at a named commit, never as output of the paid call. `live-e2e-A1` is handled the same way.
- **Pipeline version must be inferred.** No recording stores a commit. The manifest gives the commit by comparing recording time with `git log`, and marks the value `inferred`.
- **Original timestamps survive in the manifest only as far as needed.** The source file name and checksum identify the run.

**Implemented layout (Milestone 0)**

| Path | Contents |
|---|---|
| `tests/fixtures/recorded/paid/` | Six sanitized paid recordings. Immutable |
| `tests/fixtures/recorded/derived/` | Two offline replays, labeled `derived_offline_replay` and `paidModelOutput: false` |
| `tests/fixtures/recorded/manifest.json` | Provenance |
| `tests/fixtures/recorded/expected-outcomes.json` | Reviewed expected behavior |
| `scripts/recorded-fixture-sanitizer.ts`, `scripts/recorded-fixture-replay.ts`, `scripts/generate-recorded-fixtures.ts` | Generator. `npm.cmd run fixtures:recorded -- --check` compares without writing |
| `.gitattributes` | Keeps fixture bytes identical on every platform |

**Provenance manifest**

One `tests/fixtures/recorded/manifest.json` entry per fixture, recording:

- source artifact name;
- sanitization process: sanitizer version and rules;
- sha256 of the original and of the sanitized copy;
- model and pipeline version, with the pipeline value marked `recorded` or `inferred`;
- whether it came from a real paid call, and whether that call succeeded;
- which fields were removed or replaced;
- which content is raw output, and which is derived.

The manifest's original checksum can be verified only where the original exists. Tests on a clean checkout verify the sanitized checksum.

**Fixtures stay fixed while behavior changes.** Stored audit and evidence results are a historical record, so an intentional audit change must not alter a fixture. Current expected outcomes live in a separate reviewed file beside them. Changing that file is how a behavior change is accepted, and each edit states why.

**Schema batch**

`P2-001`, `P2-006`, `P2-007` and `P1-004` should land as one version change, with a single reader for v1. If `required` capture from P0-002 is built in Milestone 1, leave it behind an additive optional field until this batch, or move that sub-step to Milestone 2.

| Contract | Change | v1 handling |
|---|---|---|
| `SiteSnapshot` | Coverage, optionally `required` capture | Coverage reads as unknown, and the v1 hash recipe is kept for v1 data |
| `EvaluationResult` | `userStateHash` | Recomputed, never migrated |
| `SafeActionPlan` | Model and evidence hashes, enumerated reasons | Recomputed, saved plans stay as history |
| `ProcedureModel` | Primary goal | Absent means current behavior |
| Live artifact | Scope and conformance | v1 reader for saved runs |

**Recorded bundle:** any audit output change triggers `ARTIFACT_STALE` at `src/ui/adapters/recordedExtractionProvider.ts:155-160`. Rebuild with `build:recorded` in the same commit, and review the diff.

**Extension branch:** `feat/browser-extension` will drift further with each contract change. Decide D-8 before Milestone 2.

---

## 14. Documentation cleanup plan

| Document | Location | Current text | Correction |
|---|---|---|---|
| `ARCHITECTURE.md` | 3-4 | Hackathon blueprint and deadline | Current status and date, plus the D-4 scope tiers |
| | 116 | Fastify | Node HTTP, as in `src/server/live-extraction-server.ts:3-7` |
| | 223 | Plans bound to hashes | True only after P2-001 |
| | 232 | Steps show page and URL | True only after P2-005 |
| | 309-312 | Fixed-goal API | Goal-bearing v2 request |
| | 570 | Validator hash behavior | Reflect the shared sequence after P2-002 |
| | 715 | Fixed demo goal | Editable goal |
| | 740 | `vite.config.ts` | `vite.ui.config.ts` |
| | 761 | `artifacts/` ignored | The D-1 policy: sanitized fixtures in `tests/fixtures/recorded/`, and how local recordings are kept out of Git |
| | 171, 849 | Audit limits | New guarantee from P0-002 |
| | 916-933 | Hackathon Definition of Done | Replace with section 16 |
| `AGENTS.md` | Commands section | Phase 1 commands and `npm run dev` | Actual scripts |
| | Dependency direction | `ui -> orchestration \| decision` | Result of D-6 |
| `README.md` | 130, 133 | Model name, `LIVE_EXTRACTION_MODE` | Validated model, and remove from server setup |
| `.env.example` | 4 | `claude-sonnet-4-5` | Validated model |
| `docs/hackharvard-demo-runbook.md` | 3, 120 | One fixed goal | Mark as a dated historical record |
| `docs/hackharvard-pitch-script.md` | 15 | Fixed goal | Mark as a dated historical record |
| `docs/live-extraction-api.md` | 133, 218-219 | Fixed goal and scope | Goal-scoped behavior |
| `docs/live-extraction-local-development.md` | Whole | Live setup | Final process from P1-002, including the opt-in command and its limits |
| New: recorded-fixture guide | `tests/fixtures/recorded/` | None | How fixtures are produced, reviewed and labeled, and how expected outcomes change |
| `docs/live-extraction-implementation-plan.md`, `docs/parallel/` | Whole | Historical plans | Mark as historical, remove local paths |

---

## 15. Live-validation plan requiring explicit paid-call approval

**Nothing in this section may run without the owner's explicit approval, given at the time of the run.** Approval for one step does not extend to the next. No earlier approval, including the decisions recorded in section 17, authorizes a paid call.

**Preconditions**

- Milestones 0 to 4 complete, plus ARCH-P1-007 and ARCH-P1-008 (D-10).
- Offline suite green at the exact commit, including the mocked harness.
- A spending cap, request cap and model allowlist agreed, and entered as harness limits.
- All runs use the D-10 harness. No other paid entry point exists.

**Cost estimate:** saved runs recorded about 0.08 to 0.11 USD each, with about two calls per run. Three goals once costs about 0.30 USD. Three repeats of each goal cost about 0.90 USD. Confirm current pricing and account for a changed prompt size before approving.

**Steps**

| Step | Action | Stop if |
|---|---|---|
| 0 | No-model start check: server, portal on 5180, UI, configuration | Any configuration failure |
| 1 | One A1 run through the harness | TLS failure, timeout, schema failure, any harness limit |
| 2 | One A2 run through the harness | Same, or an outcome outside the required table below |
| 3 | One A3 run through the harness | Same |
| 4 | Replay all three through the offline suite | Any difference from the Live outcome |
| 5 | Optional: one run through the real browser UI, needing its own approval | Any provenance, status or display mismatch |
| 6 | Optional: repeat each goal twice for U-2 and U-6 | Budget reached |

**Required outcomes**

| Goal | Expected |
|---|---|
| A1 | Eligible facts give `ready`, 1 step, confirmation required, `autoExecutable: false`. Instant or processing gives `blocked` |
| A2 | `review_required` or a properly evidenced route. Never an invented recovery permission, and no informational `user_task` actions |
| A3 | Missing information gives `needs_information`, with the five facts. Reference, or date with amount, gives `ready`. `account_secured=false` remains `ready`. User-initiated and user-authorized cases give `blocked`. Every step has `autoExecutable: false` |

**Rules**

- Maximum one run at a time, with no automatic retries.
- A failed run stops the sequence for review. It does not trigger a rerun.
- Save sanitized, uniquely named artifacts. Never overwrite a prior recording.
- Record the commit, exact request configuration, token usage, cost, duration, source selection, normalizations, audit, evidence, planner outcomes and raw DTOs, with no secrets.
- Do not edit a failed result into success. Fix the code, get new approval, and run again.
- The harness proves the server-to-planner path, not the browser. Do not claim UI verification unless step 5 was run and checked visually. Record it separately from the harness result.

---

## 16. Definition of "production-quality enough"

This project is an evidence-first prototype for controlled sites, not a banking product. It is good enough when all of these are true:

**Safety**

- [ ] Every false-ready probe in Appendix A fails closed in automated tests.
- [ ] Mutation tests on recorded models show that removing a restriction or requirement is caught, or the remaining gap is listed by name.
- [ ] The screen never shows a `ready` for facts other than those displayed.
- [ ] Every path to a plan uses one trust sequence, including the audit.

**Truthfulness**

- [ ] Every label says what produced the result.
- [ ] `ARCHITECTURE.md` states guarantees the code actually enforces, and names the rest as limits.
- [ ] The UI still states that results are guidance, not a guarantee.

**Reliability**

- [ ] A1, A2 and A3 pass Live through the D-10 harness and the real server on the release commit.
- [ ] A clean checkout runs the full offline suite with no silent skips, from committed sanitized fixtures.
- [ ] Each paid failure leaves a replayable, secret-free record.
- [ ] Every paid entry point enforces model, request, retry and cost limits.
- [ ] Negative goals cost nothing.

**Maintainability**

- [ ] One extraction pipeline, one trust sequence, enforced import direction.
- [ ] One vertical-slice command runs offline.
- [ ] A new contributor can run offline mode from the README alone.

**Explicitly not required:** multi-user support, a database, a deployed service, a second enabled site, public-website support, execution of actions, or a proof of semantic correctness.

---

## 17. Open architecture decisions requiring owner input

### Resolved decisions

| ID | Date | Decision | Effect on this plan |
|---|---|---|---|
| D-1 | 2026-11-04 | Sanitized copies of the A1, A2 and A3 recordings may be committed, with a provenance manifest. Originals are untouched. Tests fail if fixtures are missing. Real recordings stay distinct from synthetic fixtures. Fixture creation is its own reviewed milestone, before any audit or validator change | ARCH-P1-003, Milestone 0 and section 13 |
| D-4 | 2026-11-04 | Northstar is the supported scope. Configured, controlled, allowlisted sites are the intended next scope. Arbitrary public websites are not supported. Priorities stay Northstar-based, and public-site risks reach P0 only if they also affect Northstar or controlled sites. **Superseded in part by D-11 (one configured public origin https://www.uscis.gov for the 6-week experiment)** | Section 9, P1-004, P1-007, P1-008, P2-003. No P0 or P1 item changed priority |
| D-2 | 2026-11-05 | Referenced string facts have closed, exact value sets, and values outside them fail closed. See below | ARCH-P0-001 |
| D-10 | 2026-11-04 | The historical harness is not retained and must not be reconstructed. A new harness reuses the production server and orchestration path, with opt-in paid execution, enforced limits, and offline mocked coverage. Paid validation waits for all earlier milestones and fresh authorization | ARCH-P1-001, ARCH-P1-002, Milestone 4 and section 15 |
| D-11 | 2026-12-07 | Option B. Exactly one public origin, `https://www.uscis.gov`, with seed URLs in server configuration; browser and user cannot override; read-only. Replaces D-4 only for "configured controlled sites" (Northstar plus USCIS). Arbitrary sites stay out of scope | Section 9 scope tiers and second-site gate; `ARCHITECTURE.md` §1–§2; task W4-01 |
| D-12 | 2026-12-07 | Option B. Non-GET requests to origins outside the allowlist that are not main-frame navigations are aborted and counted in diagnostics, without failing the collection. Non-GET to an allowlisted origin still aborts the collection | `ARCHITECTURE.md` §6.1; task W3-04 |
| D-13 | 2026-12-07 | Option D, with fallback to B. Rules come from a fully visible primary source (USCIS Policy Manual, Vol. 1, Part B, Ch. 4); the visibility rule is unchanged. If task W2-03 shows the source does not cover the golden criteria or exceeds the per-page text limit, fall back to B: collapsed text with a visibility marker, a `SiteSnapshot` schema-version change (conditional task W3-05). Clicking to expand (C) is rejected | `ARCHITECTURE.md` §6.1; U-3; tasks W2-03, W3-05 |
| D-14 | 2026-12-07 | Option C. PDFs are not collected and never serve as evidence. A PDF-only constraint is marked unavailable to the system, not counted as a silent loss, and counted in transfer cost | `ARCHITECTURE.md` §6.1, §16 |
| D-15 | 2026-12-07 | Option C. Other domains are not collected. A needed value becomes a user-supplied fact, with the source link in a human task | `ARCHITECTURE.md` §6.1, §16 |
| D-16 | 2026-12-07 | Option A. Table or arithmetic thresholds (150% of the poverty guidelines by household size) become a boolean user fact with a source link. The lost calculation is a known cost, counted in the usefulness rubric | `ARCHITECTURE.md` §16; task W5-05 |
| D-17 | 2026-12-07 | Options B and D. A citation needs at least K words after the shared normalization; K defaults to 4, is set by task W2-04, and is never below 3. A rule is valid only if every citation is valid. One shared function serves `src/evidence/` and Stage 1 | ARCH-P0-007; `ARCHITECTURE.md` §6.4, §9; tasks W2-04, W3-01 |
| D-18 | 2026-12-07 | Option B. Orchestration compares the snapshot with collector options. Coverage is incomplete on any per-page limit, or when `pages.length === maxPages` and the queue of unvisited URLs is not empty. The queue is rebuilt from the snapshot and excludes links deeper than `maxDepth`. Incomplete coverage caps the plan at `review_required`. No contract change | ARCH-P1-004; `ARCHITECTURE.md` §16; task W4-02 |
| D-19 | 2026-12-07 | As recommended. Hand-authored `tests/fixtures/uscis/golden-fee-waiver.json`; pinned snapshot id and hash recorded before `frozenAt`; freezing follows task W4-03, and quotes missing from the snapshot are corrected before freezing without errata; the owner checks every `restrictive` constraint and signs `docs/uscis/golden-notes.md`; after freezing, changes only through `errata` with a reason and date | `ARCHITECTURE.md` §15; tasks W3-03, W4-03, W4-05 |

### D-1 clarifications (2026-11-05)

- All recordings referenced by current tests are covered by Milestone 0.
- Original recordings are preserved byte-for-byte, and complete snapshots are kept.
- Failed recordings stay failed. Nothing the paid output did not contain is added to them.
- Replay results are stored separately, and labeled as derived offline artifacts.
- Pipeline commits are marked inferred where a recording has no commit SHA.
- Recorded fixtures are immutable. Expected outcomes live in a separate reviewed file.
- The missing recording may be repointed or removed only with a recorded reason and equal or stronger coverage. It was instead found and restored with assertions unchanged, which needs owner acceptance at fixture review.

### D-2: closed string-fact semantics (2026-11-05)

1. Every string `FactDefinition` referenced by a policy condition must have a non-empty `allowedValues`.
2. Every string literal in that fact's `eq`, `neq`, `in` or `not_in` conditions must be an exact member of `allowedValues`.
3. A `UserState` string value outside the set fails closed. It never produces `ready`, is never treated as an ordinary non-match, and should produce a typed review or domain-validation result.
4. Decision-bearing string facts do not use unrestricted free-text controls. The UI renders a bounded selection from canonical `allowedValues`.
5. Case mismatch is not solved by implicit lowercase conversion in the evaluator. Canonical values are produced and consumed consistently. User-facing labels may be separate.
6. A complete `allowedValues` set is not inferred from extracted rule literals alone. They prove referenced values, not domain completeness.
7. Extraction declares the closed set when the source supports it. If the complete set cannot be established, the rule or model requires review.
8. High-cardinality or sensitive form data is not modeled as decision-bearing enumerated strings. Use non-sensitive boolean availability or supplied facts where policy only needs that distinction.
9. Compatibility: `allowedValues` stays optional for string facts no condition references. The public Zod contract does not change in Milestone 0. ARCH-P0-001 finds the smallest fail-closed boundary before proposing any schema-version change.
10. Number and boolean domains are outside D-2 unless ARCH-P0-001 finds the same concrete unsafe path.

Acceptance criteria are under ARCH-P0-001. This replaces the plan's earlier recommendation to derive domains from rule values.

### Open decisions

| ID | Decision | Options | Recommendation | Blocks |
|---|---|---|---|---|
| D-3 | Add a paid completeness pass? | Deterministic only, or an extra call that may only add review findings | Decide after U-6. It raises cost per analysis | P0-002 step 5 |
| D-5 | Schema compatibility | v1 reader, or regenerate everything | v1 reader for models and snapshots. Plans recomputed | P2-001 |
| D-6 | Where does evaluation run? | Browser with shared module, or move to server | Keep in browser through a shared browser-safe module. Update `AGENTS.md` | P2-002 |
| D-7 | Future of Verified fixture mode | Correct the fixture, relabel it, or remove it | Correct the fixture so `ready` is earned | P0-005 |
| D-8 | Extension branch timing | Rebase before Milestone 2, after it, or park it | Park until the schema batch lands | Milestone 2 |
| D-9 | Branch and worktree policy | Keep `main` only, and which worktrees to retire | Keep `main`, retire merged worktrees after review | P3-005 |

No open decision blocks Milestone 1 except fixture review. D-3 is decided after U-6, and D-7 is needed for ARCH-P0-005 in Milestone 2.

---

## Appendix A: Probe catalogue

All probes use the real modules at `f0bd37c`, with no network. Synthetic probes use a one-page snapshot on `http://127.0.0.1:5180/help`, with hashes computed by the real functions. "Saved" probes rebuild the model from saved DTOs through `validateFocusedSourceCatalogBindings`, `analyzePolicyExtraction`, `validateProcedureMapping` and `replayStagedExtraction`.

**Result key:** `FALSE READY` means `ready` where the expected result is not `ready`. `HELD` means the protection worked.

| ID | Input | Result |
|---|---|---|
| P1 | Permit on status. Prohibit `type eq "Instant"`, with allowed value `instant`. User `instant` | FALSE READY |
| P1c | Same, with rule value `instant` | HELD: `review_required`, `POLICY_CONFLICT`, `PROHIBITED` |
| P2 | No `allowedValues`. Prohibit `instant`. User `Instant` | FALSE READY |
| P3a | Omit verbatim "Instant transfers cannot be canceled." | HELD: `UNMODELED_EXCEPTION` |
| P3b | Omit "Instant payments are final and irreversible." | FALSE READY |
| P3c | Omit "Instant transfers are stopped from being reversed after submission." | FALSE READY |
| P4 | Prohibition mapped to another action | HELD: `review_required` |
| P5 | "Cancel transfer" bound to "Delete my account" | FALSE READY, with the true label displayed |
| P6 | One valid and one fabricated citation | FALSE READY, with `degraded` evidence. Blocked earlier in Live Stage 1 |
| P7 | Evaluate state A, plan state B, same revision | FALSE READY at API level. No current caller |
| P8 | `needsReview` prohibition, bad-excerpt prohibition, conflict in both orders, unknown prohibition, wrong type, no rules | HELD in all cases |
| P8t | Tampered action label with unchanged hash | Validator reports `valid`. Live and recorded paths recompute hashes separately |
| P9 | Goal list on saved snapshot | A1, A2, A3 scoped correctly. Ambiguous, bread, `transfer`, injection and `dispute a charge` stop. `help` is incomplete. Savings and mortgage scope to unrelated actions |
| N1a | Saved A1: prohibition narrowed with an impossible conjunct | HELD by the permit's own qualifiers: `blocked` |
| N1b | N1a, with the permit's type condition removed | HELD: `MISSING_QUALIFIER`, `review_required` |
| N1c | General permit. Prohibition narrowed, or inverted to `neq` | FALSE READY in both cases |
| N2 | Saved A3: delete each non-permit rule, all boolean facts false | Weak test: other requirements still failed. Replaced by N2b |
| N2b | Saved A3: delete a requirement while its own fact fails | FALSE READY for both requirements tested |
| N3 | Saved A3: requirements rewritten as `X OR NOT X` | FALSE READY |
| N4 | Saved A3: permit excerpt replaced with `a` | FALSE READY, no evidence issue |
| N5 | Permit `neq completed` citing "unless they are completed" | HELD: `QUALIFIER_UNCERTAIN` |
| N5b | Permit `neq completed`, no qualifier word. User `Completed` | FALSE READY. Control `completed` is `blocked` |
| N6 | 1,437-character block producing a finding | Fails `LiveSemanticAuditFindingSchema` |
| N7 | Saved A1 DTOs, fake transport, goal "Apply for a mortgage" | Accepted, `ok: true`. No post-model goal check |
| N9 | Saved A1 casing variants | Exact values `ready`. `instant` gives `PROHIBITED`. Other variants give `blocked: NOT_PERMITTED` |
| N10 | User value `wire`, outside `allowedValues` | FALSE READY at engine level. UI select prevents it for enumerated facts |
| N11 | `buildSiteSnapshot` with `maxBlocksPerPage: 2` | Restriction dropped, no marker, FALSE READY |
| N12 | Mock A3 fixture, empty facts | DI selects "Submit mistaken transfer report" for the unauthorized goal |
| N13 | `Infinity` in `UserState` | Rejected by the schema |
| F1 | Verified fixture default scenario, audit applied | Without audit `ready`, 2 steps. With audit `review_required`, 0 steps |
| G1 | `scripts/replay-saved-stage2.ts` logic, audit applied | `completed_not_self_initiated` changes from `review_required` to `blocked`. No false ready |

### Saved model outcomes under current code

| Goal | Evidence source | Result |
|---|---|---|
| A1 | Real Claude output, replayed | Audit clear, evidence `valid`, 4 rules. Eligible facts `ready` with 1 step. Instant or processing `blocked`. Unknown type `needs_information` |
| A2 | Real Claude output, replayed. Predates `90e78f9` | Evidence `degraded`, permit rejected, `review_required` in all tested states |
| A3 | Real Claude output. **The Live run failed.** Offline replay only | Audit clear, evidence `valid`, 5 rules, 1 action. Missing information gives `needs_information`. Reference, or date with amount, gives `ready`. `account_secured=false` gives `ready`. User-started or user-authorized gives `blocked`. Every step has `autoExecutable: false`. Reconfirmed by replay in this review |
