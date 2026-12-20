# Classified merge gate

`merge-gate.yml` is an opt-in reusable workflow. Call it with job ID `gate`;
its terminal check is `gate / AI Merge Gate`. Existing entry points retain
their defaults. Ordinary dogfood events retain contents-read and pull-request-write
permissions; only the opt-in strict job receives the additional OIDC/check scopes. Enable the new caller first,
validate the dedicated reviewer App and local review configuration, and verify the check reports on every relevant
pull request before making its context required. Keep the existing CI validation requirement during rollout.

The caller grants `contents: read`, `pull-requests: write`, `checks: write`,
`actions: read`, and `id-token: write`. Pass trusted configuration through the
five required string inputs: `trusted_author_ids`, `sandbox_author_ids`,
`renovate_author_ids`, `gate_bot_id`, and `gate_bot_login`. ID lists are JSON
arrays of positive numeric GitHub user IDs; the sandbox list must be nonempty.
Resolve App bot IDs independently before configuring them. PR text and labels
cannot establish an author's identity. Keep caller configuration on a protected
branch; do not derive these inputs from the PR body or other PR-controlled data.

The outer workflow calls `merge-gate-classify.yml`, then runs the STANDARD
verdict and policy reviews in parallel before its terminal gate. Classification
contains independent triage and Gitleaks jobs, the bounded local decision, and
a result job that requires successful triage and scanning. Each workflow stays
within three job dependency levels. Only the class, exact head, and verified
scan result cross the reusable-workflow boundary; failed or missing scan results
cannot authorize publication. The local router role must authorize the
classification workflow; the dedicated reviewer token remains confined to
`merge-gate.yml` and its existing protected workflow identities.

The workflow applies these classes:

- **RISKY:** protected paths from `hold-class.json`, including previous names;
  renamed/deleted files; configured public-sandbox authors; explicit `hold` or
  `human:review` labels. Gitleaks must pass before classification is published.
  The technical gate may pass, but it creates no approval. Complete independent
  exact-head review and manual merge through the owner's established process.
- **TRIVIAL:** complete Markdown-only changes or verified Renovate dependency
  candidates, confirmed by the local `medium` role. Renovate candidates require
  the immutable bot author on every commit; package manifest changes must be
  dependency patch increments with unchanged other fields. Lockfile candidates
  use a narrow filename allowlist. PR update-table text alone is insufficient.
- **STANDARD:** everything else, including unknown authors, formatting without
  authoritative head-bound proof, oversized or incomplete candidate diffs, and
  failed/timed-out/invalid local decisions. Both the unchanged existing verdict and strict
  blocking policy gate must pass. The canonical repository must enable its
  existing dogfood verdict; skipped legacy eligibility cannot satisfy this gate. Overrides and missing/neutral policy results
  cannot satisfy this path.

Local decisions run only for explicitly trusted same-repository authors after
Gitleaks succeeds. File patches are bounded to 48,000 serialized characters and
fetched again in the trusted local job after the scan and sent as untrusted
data. Patch content is kept in memory and never emitted as job outputs or
step environment values. The job has a one-minute timeout and the model request
has one 55-second deadline, without retries or redirects. Configure the existing
local-model-setup variables (`LLM_ROUTER_BASE_URL`, `OPENBAO_ADDR`,
`AI_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`, `AI_MERGE_GATE_DAILY_RUN_LIMIT`,
`AI_MERGE_GATE_ROUTER_ROLE`, `AI_MERGE_GATE_ROUTER_KEY_SELECTOR`). STANDARD
continues to use the policy gate's existing scoped router secret interface.
`GITLEAKS_LICENSE_KEY` is required for every class.

The dedicated reviewer App needs only checks/statuses/pull-request write and
metadata read permissions. It must differ from the PR author. Configure its
OIDC role for the reusable workflow identity at `refs/heads/main` or
`refs/tags/v4`; provisioning is a separate prerequisite. The publisher checks
the configured immutable bot identity, re-reads the live PR head/base before
status publication and approval, and verifies the status creator against that
identity. It publishes `merge-gate/classification` with state `success` and
exact description `class=TRIVIAL`, `class=STANDARD`, or `class=RISKY`.
TRIVIAL/STANDARD approvals explicitly name the reviewed commit.

The gate never enables auto-merge. Any separate auto-merge consumer must require
the classification status from the configured App and accept only TRIVIAL or
STANDARD at the current head. In particular, technical success for RISKY does
not authorize auto-merge. Qodo PR-Agent remains advisory outside this graph.
