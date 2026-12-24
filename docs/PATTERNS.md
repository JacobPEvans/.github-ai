# Patterns Reference

All AI workflows in this repository use the provider-neutral `run-ai-agent`
adapter. The following patterns are shared by the reusable workflows.

Some groups of patterns have their own page:

- [Basic patterns](patterns/basics.md): standard, instruction injection, dynamic prompt, gate, extracted script
- [Dispatch](patterns/dispatch.md): post-merge dispatch, AI dispatch
- [Utility workflows](patterns/utility.md): non-AI utility
- [Bot guard](patterns/bot-guard.md): which bots may start an AI workflow
- [Pull requests](patterns/pull-requests.md): review responder, scope classify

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

The shared PR helper's active shape is:

| Shape | Helper fn | When | Used by |
| --- | --- | --- | --- |
| **New** branch + open a PR | `openPr` | new PR from work | `cc-issue-resolver`, `post-merge-*` (`shared/pr-from-file.js`) |

**Workflows**: issue-resolver, post-merge-docs-review, post-merge-tests.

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
title/branch from the issue instead of a file.

### Prompt rules for a write-workflow

- Tell Claude to make the change with `Edit`/`Write`/`MultiEdit` only.
- Tell Claude **NOT** to run git, NOT to `gh pr create`, NOT to push — the workflow commits.
- For non-issue workflows: tell Claude to write the PR title (first line) + body to
  `.claude-pr.md`, or to write nothing if it has no change to propose.

---

## AI Provenance Pattern

All PR-creating workflows attach a standardized provenance footer to every PR body so AI-created PRs are fully self-documenting.

**Workflows**: post-merge-docs-review, post-merge-tests, issue-resolver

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
    pr-review-${{ github.repository }}-${{ github.event_name }}-
    ${{ github.event.pull_request.number || github.event.issue.number || github.ref }}
  cancel-in-progress: false  # Never cancel — queue instead to avoid wasting AI tokens
```
