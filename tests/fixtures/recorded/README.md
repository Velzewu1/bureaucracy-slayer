# Recorded fixtures

Sanitized copies of real paid Claude runs, kept so that a clean checkout runs the A1, A2 and A3 regressions. Tests read these files directly, so a missing file fails a test rather than skipping it.

## Layout

| Path | Contents | Paid model output? |
|---|---|---|
| `paid/` | Sanitized copies of real paid runs. A `.failed` name means the run failed | Yes, in the DTOs. See each manifest entry |
| `derived/` | Offline replays of saved DTOs, produced by this repository's code | **No** |
| `manifest.json` | Provenance: sources, checksums, model, pipeline commit, status, transformations | Not applicable |
| `expected-outcomes.json` | Current expected behavior. Reviewed by hand | Not applicable |

Synthetic fixtures do not belong here. They live in `tests/fixtures/p0.ts`, `tests/integration/live-extraction/` and `src/ui/fixtures/`.

## Rules

- **Recorded fixtures are immutable.** The generator refuses to replace a file whose content differs.
- **Failed runs stay failed.** Canonical models, audit results and evidence results that a paid run did not produce are never added to its fixture.
- **Derived results stay separate.** Replay output goes in `derived/`, labeled `derived_offline_replay` with `paidModelOutput: false`.
- **Pipeline commits are inferred.** No recording stores a commit, so the manifest gives the latest commit before the run and marks it `inferred`. A run may have included uncommitted changes.
- **Snapshots are complete.** Every page, block and action feeds the snapshot hash, so nothing inside a snapshot is removed. Email addresses there are fictional `northstar-mock.example` portal text.

## Changing expected behavior

Edit `expected-outcomes.json` in a reviewed change and say why. Do not touch `paid/`. Historical input evidence must not change because behavior did.

## Regenerating

```powershell
npm.cmd run fixtures:recorded -- --check
```

This needs the original local recordings, reads them without changing them, and makes no network call. Without `--check`, the tool writes only missing files. It is not part of the default test suite, because the originals are not tracked in Git. They were committed in `ec2f7e6` and untracked by the next commit, so they remain only in history. The source of truth is the sanitized fixtures in this directory and `manifest.json`.

`.gitattributes` marks this directory `-text`, so checksums stay valid on every platform.
