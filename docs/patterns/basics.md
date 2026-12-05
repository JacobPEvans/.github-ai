# Basic Patterns

## Standard Pattern

Used by most workflows. Static prompt, least-privilege agent access.

**Workflows**: issue-triage, issue-hygiene, issue-sweeper, best-practices, next-steps (scheduled)

**Key elements**:

- Immutable checkout of the prompt asset from `dryvist/ai-llm-prompts` plus this repository's scripts and `run-ai-agent` action at the workflow's commit
- `render-prompt.sh` to render the static prompt into a step output
- `run-ai-agent` with the org selector, both provider credentials, and the
  narrowest permission profile that can complete the task

```yaml
- name: Render prompt
  id: prompt
  run: bash .ai-workflows/.github/scripts/render-prompt.sh .ai-llm-prompts/automation/ai-workflows-<name>.md

- name: Run AI agent
  uses: ./.ai-workflows/.github/actions/run-ai-agent
  with:
    agent: ${{ vars.GH_ACTION_AI_AGENT || 'claude' }}
    base_url: ${{ secrets.LLM_ROUTER_BASE_URL }}
    api_key: ${{ secrets.LLM_ROUTER_API_KEY }}
    allowed_bots: "github-actions"
    prompt: ${{ steps.prompt.outputs.content }}
    allowed_tools: "Read,Glob,Grep,LS"
    permission_profile: read-only
    claude_model: ${{ vars.GH_ACTION_AI_MODEL_EXAMPLE || vars.GH_ACTION_AI_MODEL }}
    codex_model: ${{ vars.GH_ACTION_AI_CODEX_MODEL }}
```

---

## Canonical Instruction Injection Pattern

Gives every CI agent run the same org-wide baseline instructions a local dev
machine loads via nix (`dryvist/ai-assistant-instructions`: `AGENTS.md` +
`agentsmd/rules/`). Implemented once inside the shared `run-ai-agent`
composite action, so **all** AI workflows inherit it with no per-workflow
edits.

**How it works** (`.github/actions/run-ai-agent/action.yml`):

1. Sparse-checkout `dryvist/ai-assistant-instructions` at a pinned release
   commit (Renovate-managed) into `.ai-instructions`, `continue-on-error: true`
   (fail-open).
2. Deliver the canonical guidance to the native user-instruction location for
   the selected agent.
3. `claude-code-action` loads `~/.claude/CLAUDE.md`; Codex loads the delivered
   `AGENTS.md` from its configured home.
   `settingSources` default is `user`+`project`+`local`), so the content is
   delivered verbatim — no `claude_args` escaping. The consumer repo's own
   `CLAUDE.md` still auto-loads as **project memory** on top, exactly as locally.
4. An always-run cleanup removes the `.ai-instructions` checkout so it is never
   staged into a verified commit. `~/.claude` lives outside the workspace, so it
   is not staged and persists into the Claude step.

**Why user memory, not `claude_args --append-system-prompt`**: the action runs
`claude_args` through `shell-quote` + a comment-stripper, which would blank every
`${VAR}` and delete every `#`-leading markdown heading in the payload. User
memory is loaded by the same native mechanism as a local machine, with full
fidelity and zero escaping.

**Opt out** per caller with `inject_instructions: "false"`.

---

## Dynamic Prompt Pattern

Used by workflows whose prompts need runtime values (SHAs, repo names).

**Workflows**: ci-fix, post-merge-docs-review, post-merge-tests

**How it works**: Pass values via `env:` on the render step, then name them as positional args to `render-prompt.sh`:

```yaml
- name: Render prompt
  id: prompt
  env:
    MERGE_SHA: ${{ github.sha }}
    REPO_FULL_NAME: ${{ github.repository }}
  run: bash .ai-workflows/.github/scripts/render-prompt.sh .ai-llm-prompts/automation/ai-workflows-post-merge-tests.md MERGE_SHA REPO_FULL_NAME
```

The prompt file uses `${MERGE_SHA}` and `${REPO_FULL_NAME}` as placeholders.

---

## Gate Pattern

Used by workflows with a pre-check job that decides whether to run the expensive Claude step.

**Workflows**: best-practices (check-recent-activity), post-merge-docs-review (check-relevance), post-merge-tests (check-test-infra),
ci-fix (should-fix), issue-resolver (eligibility check), cc-dep-review (eligibility check), cc-release-notes (head-SHA dedup)

**Structure**: Two jobs — a lightweight gating job followed by the Claude job that only runs if the gate passes:

```yaml
jobs:
  check-activity:
    outputs:
      should_run: ${{ steps.check.outputs.should_run }}
    steps:
      - uses: actions/github-script@v8
        # ... lightweight check

  run-claude:
    needs: check-activity
    if: needs.check-activity.outputs.should_run == 'true'
    # ... Claude step
```

---

## Extracted Script Pattern

Used when workflow logic exceeds the 5-line inline threshold.

**Workflows and their extracted scripts**:

- ci-fix: `find-pr.js`, `check-attempts.js`, `post-attempt-comment.js`, `get-failure-logs.js`
- best-practices: `check-recent-activity.js`
- post-merge-docs-review: `check-docs-relevance.js`
- post-merge-tests: `check-test-infra.js`
- issue-resolver: `check-eligibility.js`

```yaml
- uses: actions/github-script@v8
  with:
    script: |
      const run = require('./.ai-workflows/.github/scripts/ci-fix/find-pr.js');
      await run({ github, context, core });
```

```javascript
// .github/scripts/ci-fix/find-pr.js
module.exports = async ({ github, context, core }) => {
  // All logic here
};
```

Pass dynamic values (issue numbers, SHAs) via `env:` on the step, read via `process.env` in the script.
