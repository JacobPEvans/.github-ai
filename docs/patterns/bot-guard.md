# Bot Guard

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
