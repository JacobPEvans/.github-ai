# Dispatch Patterns

## Post-Merge Dispatch Pattern

Used by consumer callers for post-merge workflows. `push` events are NOT supported by `claude-code-action@v1`,
so callers re-dispatch as `workflow_dispatch` and pass the commit SHA as an input.

**Workflows (consumers)**: post-merge-docs-review, post-merge-tests

**Why**: `push` events cause "Unsupported event type: push" failures in the Claude step. The reusable workflow runs fine under `workflow_dispatch`.

**Reusable workflow** accepts a `commit_sha` input to override `github.sha`:

```yaml
on:
  workflow_call:
    inputs:
      commit_sha:
        description: 'Override commit SHA for workflow_dispatch callers'
        required: false
        type: string
```

**Consumer caller** (two-job pattern — dispatch on push, call reusable on workflow_dispatch):

```yaml
name: Post-Merge Test Review
on:
  push:
    branches: [main]
  workflow_dispatch:
    inputs:
      commit_sha:
        description: 'Commit SHA to review'
        required: false
        type: string
permissions:
  actions: write
  contents: write
  pull-requests: write
jobs:
  dispatch:
    if: github.event_name == 'push'
    runs-on: ubuntu-24.04
    steps:
      - name: Re-trigger as workflow_dispatch
        run: |
          gh workflow run "${{ github.workflow }}" \
            --repo "${{ github.repository }}" \
            --ref main \
            -f commit_sha="${{ github.sha }}"
        env:
          GH_TOKEN: ${{ github.token }}
  review:
    if: github.event_name == 'workflow_dispatch'
    uses: JacobPEvans/.github-ai/.github/workflows/cc-post-merge-tests.yml@v1
    with:
      commit_sha: ${{ inputs.commit_sha || github.sha }}
    secrets: inherit
```

Note: `actions: write` is required for `gh workflow run` to trigger the same workflow.

---

## AI Dispatch Pattern

Used by consumer `issue-auto-resolve.yml` callers to dispatch issues through the triage + resolve pipeline.
All actors (human and bot) are welcome — cost control is via daily dispatch limits, not bot filtering.

**Triggers**:

- `issues: opened` — new issues auto-dispatch
- `issues: labeled` with `ai:ready` — re-trigger mechanism for existing issues

**Flow**:

```text
issues:opened  → dispatch job → workflow_dispatch → triage → resolve
issues:labeled → (ai:ready?)  → workflow_dispatch → triage → resolve
                   ↑ safety:
                   - daily dispatch limit (default: 5/day)
                   - ai:ready label removed after dispatch (re-apply to re-trigger)
```

**Consumer caller** (three-job unified pattern):

```yaml
name: Issue Auto-Resolve
on:
  issues:
    types: [opened, labeled]
  workflow_dispatch:
    inputs:
      issue_number:
        required: true
        type: string
permissions:
  actions: write
  contents: write
  issues: write
  pull-requests: write
jobs:
  dispatch:
    if: github.event_name == 'issues'
    runs-on: ubuntu-24.04
    permissions:
      actions: write
      issues: write
    steps:
      - name: Dispatch as workflow_dispatch
        env:
          GH_TOKEN: ${{ github.token }}
          WORKFLOW_NAME: ${{ github.workflow }}
          REPO: ${{ github.repository }}
          ISSUE_NUM: ${{ github.event.issue.number }}
          EVENT_ACTION: ${{ github.event.action }}
          LABEL_NAME: ${{ github.event.label.name }}
        run: |
          # Filter labeled events to only ai:ready
          if [[ "$EVENT_ACTION" == "labeled" && "$LABEL_NAME" != "ai:ready" ]]; then
            echo "Label '$LABEL_NAME' is not ai:ready — skipping"
            exit 0
          fi

          # Daily dispatch limit (cost control safety valve)
          TODAY=$(date -u +%Y-%m-%d)
          COUNT=$(gh run list \
            --workflow "$WORKFLOW_NAME" \
            --repo "$REPO" \
            --event workflow_dispatch \
            --created ">=$TODAY" \
            --json databaseId --jq 'length')
          if [[ "$COUNT" -ge 5 ]]; then
            echo "Daily dispatch limit reached ($COUNT/5) — skipping"
            exit 0
          fi

          # Remove ai:ready label so it can be re-applied to re-trigger
          if [[ "$EVENT_ACTION" == "labeled" && "$LABEL_NAME" == "ai:ready" ]]; then
            gh issue edit "$ISSUE_NUM" --repo "$REPO" --remove-label "ai:ready" || true
          fi

          gh workflow run "$WORKFLOW_NAME" \
            --repo "$REPO" \
            -f issue_number="$ISSUE_NUM"
  run-triage:
    if: github.event_name == 'workflow_dispatch'
    uses: JacobPEvans/.github-ai/.github/workflows/issue-triage.yml@v1
    secrets: inherit
    with:
      issue_number: ${{ inputs.issue_number }}
  resolve-issue:
    needs: [run-triage]
    if: >-
      always() &&
      github.event_name == 'workflow_dispatch' &&
      (needs.run-triage.result == 'success' || needs.run-triage.result == 'skipped')
    uses: JacobPEvans/.github-ai/.github/workflows/cc-issue-resolver.yml@v1
    secrets: inherit
    with:
      repo_context: "<repo-specific>"
      issue_number: ${{ inputs.issue_number }}
```

**Key points**:

- `WORKFLOW_NAME` and `REPO` passed via `env:` (not inline `${{ }}`) to prevent template injection
- `always()` on `resolve-issue` ensures it runs even when `run-triage` was skipped
- `ai:ready` label is the re-trigger mechanism — removed after dispatch so it can be re-applied
- Daily dispatch limit (5/day) is the cost-control safety valve
- `actions: write` + `issues: write` scoped to the dispatch job
- Triage always runs (idempotent) — no `skip_triage` input needed
