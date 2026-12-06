# Patterns Reference

All AI workflows in this repository use the provider-neutral `run-ai-agent`
adapter. The following patterns are shared by the reusable workflows.

Some groups of patterns have their own page:

- [Basic patterns](patterns/basics.md): standard, instruction injection, dynamic prompt, gate, extracted script
- [Dispatch](patterns/dispatch.md): post-merge dispatch, AI dispatch
- [Utility workflows](patterns/utility.md): issue linker caller, non-AI utility

---

## Verified Commit & PR Pattern

**This is the ONE way every write-workflow lands commits and PRs. Do not invent another.**

### The problem (read this before adding a write-workflow)

A write-workflow must land a **GitHub-verified** commit, because the dryvist org enforces a
`required_signatures` ruleset that rejects unsigned pushes (`GH013`). There are two tempting
ways to do this that **do not work** in our workflows:

1. **`use_commit_signing: "true"`** (claude-code-action's native web-flow). The action derives
   the commit's target branch from the **trigger event's PR context**. Per its own docs: *open
   PR → pushes to the PR branch; issue → new branch; otherwise → it cannot resolve a branch.*
   Our write-workflows fire on **`workflow_run`, `issues`, `schedule`, and `workflow_dispatch`**
   — none give it a usable branch, so it commits **nothing** (observed: `base_branch: ""`, no
   commit, no branch). Proven dead under `workflow_run` (ai-workflows #267, reverted by #268)
   and under `issues` (nix-ai #998: Claude produced the fix but every write channel was denied).
2. **Claude running `git commit && git push` or `gh pr create` itself.** A CLI push is
   **unsigned** → rejected by `required_signatures` (`GH013`). This is what #261 hit.

### The solution

The agent **only edits files** (`use_commit_signing: "false"`, and no git-write /
`gh pr` / `gh api` write tools). A fresh publisher job then commits the diff
through the GitHub **`createCommitOnBranch` GraphQL mutation** using a freshly minted
**JacobPEvans-claude App installation token**. Those commits are **GitHub-VERIFIED** (satisfy
`required_signatures`), attributed to the bot, and re-trigger CI.

All of this lives in one shared helper — **`.github/actions/run-ai-agent/openhands/publish.js`** — with
two shapes:

| Shape | Helper fn | When | Used by |
| --- | --- | --- | --- |
| Commit to an **existing** branch | `commitToBranch` | fixing a PR in place | `cc-ci-fix` (via `ci-fix/commit-fix.js`) |
| **New** branch + open a PR | `openPr` | new PR from work | `cc-issue-resolver`, `code-simplifier`, `next-steps`, `post-merge-*` (`shared/pr-from-file.js`) |

**Workflows**: ci-fix, issue-resolver, code-simplifier, next-steps, post-merge-docs-review, post-merge-tests.

### Workflow shape (new-branch + PR)

```yaml
permissions:               # job-level
  contents: write
  pull-requests: write

steps:
  # 1. The agent EDITS ONLY — no git-write, no gh pr/gh api writes. For non-issue
  #    workflows it also writes its PR title (first line) + body to `.claude-pr.md`.
  - name: Run AI agent
    uses: ./.ai-workflows/.github/actions/run-ai-agent
    with:
      agent: ${{ vars.GH_ACTION_AI_AGENT || 'claude' }}
      prompt: ${{ steps.prompt.outputs.content }}
      claude_model: ${{ vars.GH_ACTION_AI_MODEL_PLAN || vars.GH_ACTION_AI_MODEL }}
      codex_model: ${{ vars.GH_ACTION_AI_CODEX_MODEL }}
      allowed_tools: "Edit,MultiEdit,Write,Read,Glob,Grep,LS,Bash(git log:*),Bash(git diff:*),Bash(git status:*)"
      base_url: ${{ secrets.LLM_ROUTER_BASE_URL }}
      api_key: ${{ secrets.LLM_ROUTER_API_KEY }}
      permission_profile: workspace
      use_commit_signing: "false"

  # 2. Mint the App token so the commit is VERIFIED + bot-attributed.
  - name: Mint PR token
    id: pr-token
    uses: actions/create-github-app-token@v3
    with:
      client-id: ${{ vars.GH_APP_CLAUDE_BOT_ID }}
      private-key: ${{ secrets.GH_APP_CLAUDE_BOT_PRIVATE_KEY }}

  # 3. Open the PR from the agent's edits via the shared helper.
  - name: Open PR
    uses: actions/github-script@v9
    env:
      PR_BRANCH: claude/<workflow>-${{ github.run_id }}
      WORKFLOW_NAME: ${{ github.workflow }}
      RUN_URL: ${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}
      EVENT_NAME: ${{ github.event_name }}
      TRIGGER_ACTOR: ${{ github.triggering_actor }}
    with:
      github-token: ${{ steps.pr-token.outputs.token }}
      script: |
        const run = require('./.ai-workflows/.github/scripts/shared/pr-from-file.js');
        await run({ github, context, core });
```

`pr-from-file.js` reads `.claude-pr.md` (title = first line, body = rest), appends the AI
Provenance footer, and excludes that file from the commit. **No `.claude-pr.md` written →
Claude declined → no PR** (clean no-op). Issue-driven resolution (`open-pr.js`) composes the
title/branch from the issue instead of a file; CI-fix (`commit-fix.js`) calls `commitToBranch`.

### Prompt rules for a write-workflow

- Tell Claude to make the change with `Edit`/`Write`/`MultiEdit` only.
- Tell Claude **NOT** to run git, NOT to `gh pr create`, NOT to push — the workflow commits.
- For non-issue workflows: tell Claude to write the PR title (first line) + body to
  `.claude-pr.md`, or to write nothing if it has no change to propose.

---

## Bot Guard Pattern

Four layers of bot filtering apply, depending on workflow type.

### Layer 1: Internal actor allowlist (`allowed_bots`)

`claude-code-action@v1` internally rejects Bot-type `github.actor` values. All dispatch patterns
(`gh workflow run` with `GITHUB_TOKEN`) set `github.actor` to `github-actions[bot]`, which would cause "Workflow initiated by non-human actor" failures.

**Fix**: Every `claude-code-action@v1` step includes `allowed_bots: "github-actions"`. This allows the trusted internal dispatch actor while
blocking external bots.

**Exception**: ci-fix uses `allowed_bots: "github-actions,claude"` because `workflow_run` events propagate the original actor.
When `claude[bot]` pushes a commit, `github.actor` is `claude[bot]` — the action strips `[bot]` and checks against `allowed_bots`.
Loop prevention is handled by the attempt counter (max 2), not by blocking the actor.

### Layer 2: PR author pre-check (`if:` on action steps)

When a bot creates a PR (e.g., the `claude` GitHub App), `claude-code-action@v1`'s built-in bot guard hard-fails the step —
producing a red CI failure. The fix: add an `if:` condition directly on the `claude-code-action` step
(and any steps that depend on its output) to check the PR author type *before* the action runs.

```yaml
      - name: Run Claude Code Review
        if: >-
          steps.eligibility.outputs.eligible == 'true' &&
          (
            github.event.pull_request.user.type != 'Bot' ||
            contains(inputs.allowed_bots, github.event.pull_request.user.login) ||
            contains(inputs.allowed_bots, '*')
          )
        uses: anthropics/claude-code-action@v1
```

When a bot creates the PR and isn't in `allowed_bots`, the step shows as **skipped** (grey) — not failed (red). CI stays green.

**Behavior by event type**:

- `pull_request` events: `github.event.pull_request.user.type` is set — bot guard applies
- `issue_comment` events (interactive job): `github.event.pull_request` is null → `'' != 'Bot'` → true — always runs
- `workflow_run` events (ci-fix): `github.event.pull_request` is null → always runs

**Consumer configuration**: the PR-triggered `issue-linker` workflow accepts an
`allowed_bots` input:

```yaml
jobs:
  link-issues:
    uses: JacobPEvans/.github-ai/.github/workflows/issue-linker.yml@v1
    with:
      allowed_bots: "claude"  # Allow Claude App PRs to be linked
    secrets: inherit
```

Supports comma-separated logins or `*` to allow all bots.

### Layer 3: Dependency bot filtering (`if:` guards)

PR-triggered workflows (issue-linker) add `if:` guards on their first job
to skip runs triggered by dependency bots (Renovate, Dependabot) and the Claude GitHub App.
This produces a clean **skipped** (grey) status instead of a **failed** (red) status.

```yaml
  gate-check:
    if: >-
      github.actor != 'renovate[bot]' &&
      github.actor != 'dependabot[bot]' &&
      github.actor != 'claude[bot]'
```

**Exception**: ci-fix does NOT block `claude[bot]` — it only blocks dependency bots (`renovate[bot]`, `dependabot[bot]`).
When Claude creates a PR and CI fails, ci-fix needs to run.
Loop prevention is handled by the attempt counter (`check-attempts.js`, max 2 attempts per PR), not by blocking the actor.

**Why at the job level**: Skipping the first job causes GitHub to show all downstream jobs as skipped too — a clean grey tree.

### Inverse of Layer 3: the dependency-review gate

`cc-dep-review.yml` is the deliberate **inverse** of Layer 3 — it runs ONLY on
dependency-bot PRs and skips everything else. It is two layers, reported under the
separate AI Merge Gate (JacobPEvans/.github → SECURITY.md → Dependency Trust): a
deterministic native gate and an advisory AI review. Renovate opens the bump PRs. A
patch bump merges after the Merge Gate is green. A minor or major bump is merged by a
person. This workflow has no internal auto-merge — it only labels and comments.

A `check-eligibility` job is the inverse gate: it runs the paid Claude review ONLY when the
PR author is a dependency bot (`bot_authors`), the highest semver bump type is in scope
(`update_types`) or a non-semver update type is explicitly included there, and no prior
review comment exists (dedup marker) — otherwise every downstream job skips cleanly (grey,
not red). Digest, pin, and lock-file-only reviews use the configured cheap model capability
when one is set. The agent is capped at eight turns, 4,096 output tokens, and a three-minute
step deadline inside the five-minute pull request job; a deadline without a handoff reports
a neutral check and skips publishing.

```js
// .github/scripts/dep-review/check-eligibility.js
if (!authors.includes(login)) return skip(`author "${login}" is not a dependency bot`);
```

Defense in depth: a native `actions/dependency-review-action` job is authoritative (fails
closed on vulnerable/transitive deps, AI-independent); the Claude reviewer is one added,
advisory-only signal that applies a `risk:*` label and posts one sticky comment — it has
no merge or auto-merge authority of any kind.

### Layer 4: Post-merge commit-author check (JS scripts)

For post-merge workflows (push→dispatch pattern), `github.actor` in the re-dispatched `workflow_dispatch` run is
`github-actions[bot]` — not the original merger. The gate scripts (`check-docs-relevance.js`, `check-test-infra.js`)
instead check the **commit author** via the GitHub API and early-return when it matches a dependency bot.

```javascript
const authorLogin = commit.author?.login || '';
const { automationBots } = require('../shared/constants.js');
// ...
if (automationBots.includes(authorLogin)) {
  core.setOutput('is_relevant', 'false');
  core.info(`Commit authored by ${authorLogin} — skipping`);
  return;
}
```

---

## AI Provenance Pattern

All PR-creating workflows attach a standardized provenance footer to every PR body so AI-created PRs are fully self-documenting.

**Workflows**: code-simplifier, next-steps, post-merge-docs-review, post-merge-tests, issue-resolver

**How it works**: Five env vars are passed to `render-prompt.sh` on the render step.
The prompt template includes a footer instruction using `${VAR}` placeholders, which `envsubst` expands at render time.

**Env vars added to render steps**:

```yaml
env:
  WORKFLOW_NAME: ${{ github.workflow }}
  RUN_ID: ${{ github.run_id }}
  RUN_URL: ${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}
  EVENT_NAME: ${{ github.event_name }}
  TRIGGER_ACTOR: ${{ github.triggering_actor }}
```

**Footer format** (appended to PR body):

```markdown
---
> **AI Provenance** | Workflow: `${WORKFLOW_NAME}` | [Run ${RUN_ID}](${RUN_URL}) | Event: `${EVENT_NAME}` | Actor: `${TRIGGER_ACTOR}`
```

The model writes PR metadata into a bounded handoff file. The fresh publisher
validates it and appends the provenance footer before creating the PR.

Comment-posting workflows (cc-dep-review) get the same footer from
`sticky-comment.js` instead, which already knows the PR number — see the
Sticky Comment Pattern below.

---

## Sticky Comment Pattern

Comment-only AI workflows (cc-dep-review, cc-release-notes) post exactly ONE marker-keyed
comment per PR and update it in place on re-runs instead of stacking
duplicates.

**How it works**: the model only writes its output to a file. An artifact carries
that file to a fresh publisher job, where `actions/github-script` runs
`.github/scripts/shared/sticky-comment.js` with write permission:

- `BODY_FILE`: the file Claude wrote; missing/empty file → Claude declined →
  clean no-op (mirrors `pr-from-file.js`).
- `MARKER_MATCH`: stable HTML-comment prefix identifying the workflow's
  comment (e.g. `<!-- cc-dep-review -->`); also doubles as the gate's dedup
  marker.
- `MARKER_WRITE` (optional): full marker embedded in the new body, letting a
  workflow carry state in the marker (e.g. a head SHA) while still matching
  the stable prefix.
- Provenance: when `RUN_URL` is set, the AI Provenance footer is appended
  automatically.

**Why comments, not body edits**: bot-owned PR bodies (Renovate,
release-please) are overwritten by their owners on every refresh; a comment
survives and keeps authorship clean.

---

## Concurrency Pattern

All AI workflows use `cancel-in-progress: false`. This queues new runs behind in-progress ones rather than cancelling them.

**Why**: Cancelling an in-progress AI run wastes tokens — the model's work is discarded. Queuing ensures every run completes.

**Rule**: AI workflows must NEVER use `cancel-in-progress: true`. Consumer repos must NOT override this at their caller level.

**Concurrency group scoping**: Groups are scoped per-entity (PR number, issue number, branch) so different entities run concurrently while the
same entity queues:

```yaml
concurrency:
  group: >-
    issue-linker-${{ github.repository }}-${{ github.event_name }}-
    ${{ github.event.pull_request.number || github.event.issue.number || github.ref }}
  cancel-in-progress: false  # Never cancel — queue instead to avoid wasting AI tokens
```

---

## PR Review Responder Pattern

**Workflow**: `cc-pr-review-responder.yml` (reusable). When a reviewer leaves
feedback, the selected agent evaluates current unresolved threads and edits the
PR checkout, but receives only read permissions.

The workflow fetches review threads deterministically into
`.review-threads.json`. The model writes bounded `.review-actions.json` entries
containing only a current thread ID, a reply under 1500 characters, and a resolve
boolean. A fresh publisher re-fetches the threads, rejects stale or unknown IDs,
lands the bounded patch through `verified-commit.js`, then performs only the typed
reply and resolution mutations with the GitHub App token. The model never sees
that token.

**Consumer caller** (`examples/pr-review-responder-caller.yml`): triggers on
`pull_request_review: [submitted]` + `pull_request_review_comment: [created]`. No
cron, no enumeration, and **no** caller-level `concurrency` (the reusable owns the
per-PR group).

**Safety invariants**:

- **Never merges / approves** — no publisher operation supports either action.
- **Fork guard** — `if:` requires `head.repo.full_name == github.repository`, so a
  fork branch is never checked out with write scope. The dispatch path resolves the
  head **SHA** (a hex OID, not the attacker-influenceable `head.ref`) from the
  trusted integer `pr_number`, avoiding branch-name injection.
- **Loop guard** — the bot's own reply is itself a `pull_request_review_comment`
  event; the `if:` excludes our bot logins (`jacobpevans-claude[bot]`,
  `claude[bot]`, `github-actions[bot]`), and `allowed_bots` does not list our bot.
- **Critical evaluation** — the prompt tells the agent to verify each claim against the
  code and push back with reasoning on wrong/opinionated feedback, and to resolve a
  thread only when genuinely settled.
- **Trade-off (documented):** dropping the old scheduled sweep drops the ~10-minute
  "let a human answer first" grace window — a review event fires immediately. A hard
  timer would need `sleep 600` (burns runner minutes) or the enumeration we deleted;
  the prompt instead skips threads the author already answered.

---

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
