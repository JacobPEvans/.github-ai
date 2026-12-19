# Scope Classification

## Scope Classify Pattern

`scope-classify.yml` is a `workflow_call` reusable workflow that gates a
caller's CI scope through a third-party classifier (typesafe.ai's `choice`
primitive, "Jev", via the official `typesafe-sdk` Python package). It runs
first and exports `outputs` — `ci`, `molecule`, `ai_review`,
`release_notes`, `e2e`, `reason`, `source` — that downstream reusable jobs
gate on, e.g. `if: needs.scope.outputs.ci == 'full'`. A skipped job still
satisfies a required status check, so the merge gate stays green on a
narrowed run. The job itself always runs and always writes its decision,
reason, and source to its own summary as an audit trail.

All decision logic lives in `scripts/scope_classify.py`, unit tested by
`scripts/test_scope_classify.py` (mocks the SDK client; no network call,
no API key needed to run it). The workflow step is a single invocation
(`python3 scripts/scope_classify.py`) — no inline `jq`/`curl`/bash
branching in the YAML.

**Rubric**: `.github/scope-rubric.md` — job classes with measured cost and
the per-output decision rules — is read by the script and rendered into
the classifier prompt, so the text a caller is gated on is reviewable and
diffable.

**Rules first, then the classifier**: the script decides two cases by
rule before the classifier is called (`rule_decision()`, unit tested,
`source: rules`). A changed lockfile or `requirements*.txt` is always
`full`/`yes`. A change where every path, including a rename's
`previous_path`, is documentation is `ci: lint-only` and `molecule: none`.
Its override (`check_overrides()`) is that an event with no pull request
has nothing to classify and resolves to `full`/`yes`. Every other
path-based decision — workflow files that survive the change,
`roles/openbao/**`, secret/auth-like names, a develop→default promotion —
is written in the rubric and judged by the classifier, which is handed
each file's `status` and a rename's `previous_path` for exactly that
purpose.

**Input by repository visibility**: public repos send title, body head,
labels, changed-file paths with line stats, and the unified diff (capped
at 60 KiB, fetched via the GitHub API). Private repos send changed-file
paths, line stats, and title only — no diff content leaves the runner.

**Fail-safe**: `timeout-minutes: 2` on the job, a 10s client-side timeout
on the SDK call. Any request failure, non-2xx response, timeout,
unparsable answer, or **out-of-enum choice value** resolves every output
to `full`/`yes` with `source: fallback` — the same safe value an override
produces. `run()` never lets an exception escape without returning that
fallback decision, and the classify step has no `continue-on-error`: a
red step must stay visibly red, not leave `outputs` empty behind a green
board.

**Output hygiene**: every value written to `$GITHUB_OUTPUT`, the summary,
or the `::notice::` line is passed through `_sanitize()` (strips CR/LF)
first — PR title/body/diff text is untrusted model input, and the
`reason` line is model output, so nothing derived from them reaches an
Actions output unsanitized.
