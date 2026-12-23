# Getting Started

Add ai-workflows reusable workflows to your repository using thin caller files.

## Prerequisites

1. [GitHub CLI](https://cli.github.com/) installed and authenticated
2. Select an agent with variable `GH_ACTION_AI_AGENT` (`claude` or `codex`;
   omitted means `claude`) and configure the model router pair, secrets
   `LLM_ROUTER_BASE_URL` and `LLM_ROUTER_API_KEY`

## How It Works

Each reusable workflow in this repo exposes `on: workflow_call`. You create a small "thin caller" file in your repo that calls it with `uses:`.
The reusable workflow handles all the logic; you just provide triggers, secrets, and permissions.

## Thin Caller Template

```yaml
# .github/workflows/<name>.yml in your consumer repo
name: <Workflow Name>
on:
  <trigger>:
    types: [<event>]
permissions:
  contents: read           # minimum needed by this workflow
  issues: write            # add what this workflow needs
jobs:
  run:
    uses: JacobPEvans/.github-ai/.github/workflows/<name>.yml@v4
    secrets: inherit
```

**Important**: Consumer callers must declare `permissions:` explicitly. CodeQL and branch protection rules may block merges if permissions are missing.

**Versioning**: Pin first-party reusable workflows to their floating major tag, for example `@v4`. The full pin policy, including third-party
actions and the OIDC exception, is in [Version Pins](../CONTRIBUTING.md#version-pins).

## AI Merge Gate

For OIDC-based check publishing, call `_ai-merge-gate-oidc.yml` with a reviewed
release SHA. Grant the calling job `checks: read`, `contents: read`,
`pull-requests: write`, and `id-token: write`.

Trigger the caller on `pull_request` types `opened`, `ready_for_review`, `synchronize`, `reopened`, `edited`,
`labeled` and `unlabeled`. The reviews read the override labels from the event, so a gate without `labeled` never
sees an override label until the next push.
A change of an override label restarts the reviews. The run of any other label waits for the run before it and repeats its pass;
it reviews only when the commit has no pass yet.

The `AI Merge Gate` check passes only when every required review passed. A cancelled, skipped or missing review fails it, also on a draft
and in a repository without the router secrets. Only the leak review may skip, and only in a private repository.
A closed pull request reports under a different check name, so the check can be a required one.

Run the caller on a test PR and verify that both the security and semantic
review jobs publish their verdict checks before switching other repositories
to that release.

---

## Available Workflows

### Event-Triggered Workflows

#### `pr-size-gate.yml`

The AI Merge Gate runs it as the `PR size` job, so every repository that calls the gate gets it with no extra caller.
The job runs only for pull requests created after `2026-11-19T20:00:00Z`; earlier pull requests skip it. It labels by
additions and deletions, ignores deleted files, generated and lock files, files under `dist/` or `vendor/`, and the
skill folders `.claude/skills/` and `.agents/skills/`, and fails at the XL threshold of 1,000 changed lines. Lines
removed from a file that stays still count. Stacked PRs are measured against their base branch, so each one counts on
its own.

#### `issue-triage.yml`

Triggered by `issues: [opened]`. Categorizes, deduplicates, and labels new issues.

```yaml
on:
  issues:
    types: [opened]
permissions:
  contents: read
  issues: write
```

#### `cc-issue-resolver.yml`

Triggered by `issues: [opened]`. Creates ready PRs for simple, well-scoped issues.

```yaml
on:
  issues:
    types: [opened]
permissions:
  contents: write
  issues: write
  pull-requests: write
```

Inputs: `repo_context` (required), `file_patterns` (optional)

#### `cc-ci-fix.yml`

Call after the CI jobs fail. The reusable workflow reads the originating run and routes same-repository PR
failures to repair and default-branch failures to issue creation. Existing `workflow_run` callers remain
compatible during migration.

A repository in the PR Reconcile sweep uses [`examples/ci-fix-caller.yml`](../examples/ci-fix-caller.yml),
unchanged, as `.github/workflows/ci-fix.yml`. The sweep dispatches it for a pull request whose checks failed;
per-repository text comes from the `CI_FIX_REPO_CONTEXT`, `CI_FIX_CI_STRUCTURE` and `CI_FIX_EXTRA_TOOLS`
repository variables. That caller uses `cc-ci-fix-oidc.yml`, the same job graph whose publish job reads its commit
token from OpenBao through GitHub OIDC, so the calling job grants `id-token: write`.

```yaml
jobs:
  ci-failure-handler:
    needs: [ci]
    if: >-
      always() && !cancelled() && needs.ci.result == 'failure' &&
      (github.event_name != 'pull_request' ||
       github.event.pull_request.head.repo.full_name == github.repository)
    permissions:
      actions: read
      contents: write
      id-token: write # required by the OIDC credential step in the fix job
      issues: write
      pull-requests: write
    uses: JacobPEvans/.github-ai/.github/workflows/suite-ci.yml@v4
    with:
      workflow_name: CI
      repo_context: Brief description of this repository
      ci_structure: Description of the CI jobs and checks
      failure_conclusion: failure
      failure_run_id: ${{ github.run_id }}
      failure_run_url: ${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}
      failure_head_branch: ${{ github.head_ref || github.ref_name }}
      failure_head_sha: ${{ github.event.pull_request.head.sha || github.sha }}
      failure_head_repository: >-
        ${{ github.event_name == 'pull_request' &&
        github.event.pull_request.head.repo.full_name ||
        github.event_name != 'pull_request' && github.repository }}
      failure_actor: ${{ github.actor }}
    secrets:
      LLM_ROUTER_BASE_URL: ${{ secrets.LLM_ROUTER_BASE_URL }}
      LLM_ROUTER_API_KEY: ${{ secrets.LLM_ROUTER_API_KEY }}
      GH_APP_CLAUDE_BOT_PRIVATE_KEY: ${{ secrets.GH_APP_CLAUDE_BOT_PRIVATE_KEY }}
```

The caller must grant `id-token: write`. The fix job's OIDC credential step requires it, and a called workflow
cannot elevate the caller's token, so a caller without it fails at startup.

Inputs: `repo_context` (required), `ci_structure` (required), `extra_tools` (optional)

#### `cc-conflict-fix.yml`

Called with `conflict_pr` for a conflicted pull request. The agent re-applies the pull request's net diff onto the
current base tip. The publisher opens a v2 pull request from branch `<head>-v2`, with the same title and labels
(never `human:review`) and the original body plus `Supersedes #N`. It closes the original, with a comment linking
the v2, once the v2's CI has started.

The run opens nothing for a pull request that is not open or not conflicted, a fork head, a v2, or one whose
`<head>-v2` branch exists. It also opens nothing when the agent's patch changes a file the original did not change,
or anything under `.github/`. The commit token comes from OpenBao through OIDC, so the caller grants
`id-token: write`.

#### `cc-post-merge-docs-review.yml`

Triggered via the dispatch pattern — consumer caller listens on `push: branches: [main]` and re-dispatches as `workflow_dispatch`.
The common provider-neutral contract retains the existing dispatch boundary.

```yaml
# Required permissions for the dispatch pattern
permissions:
  actions: write   # required for gh workflow run
  contents: write
  pull-requests: write
```

See [docs/patterns/dispatch.md — Post-Merge Dispatch Pattern](patterns/dispatch.md#post-merge-dispatch-pattern) for the full two-job consumer caller template.

#### `cc-post-merge-tests.yml`

Triggered via the dispatch pattern — consumer caller listens on `push: branches: [main]` and re-dispatches as `workflow_dispatch`.
The common provider-neutral contract retains the existing dispatch boundary.

```yaml
# Required permissions for the dispatch pattern
permissions:
  actions: write   # required for gh workflow run
  contents: write
  pull-requests: write
```

See [docs/patterns/dispatch.md — Post-Merge Dispatch Pattern](patterns/dispatch.md#post-merge-dispatch-pattern) for the full two-job consumer caller template.

---

### Scheduled Workflows

These are typically called with `schedule:` and `workflow_dispatch:`.

#### `best-practices.yml`

Weekly audit creating actionable recommendations. Gate: skips if no recent human activity.

```yaml
on:
  schedule:
    - cron: "0 3 * * 3"    # Wed 3am UTC
  workflow_dispatch:
permissions:
  actions: read # daily run limit check lists workflow runs
  contents: read
  issues: write
  pull-requests: read
```

#### `cc-code-simplifier.yml`

Simplifies recently changed code for clarity and maintainability (preserving functionality); opens a PR.

```yaml
on:
  schedule:
    - cron: "0 4 * * *"    # Daily 4am UTC
  workflow_dispatch:
permissions:
  actions: read # daily run limit check lists workflow runs
  contents: write
  pull-requests: write
```

#### `issue-hygiene.yml`

Weekly duplicate detection, links merged PRs.

```yaml
on:
  schedule:
    - cron: "0 7 * * 1"    # Mon 7am UTC
  workflow_dispatch:
permissions:
  contents: read
  issues: write
  pull-requests: read
```

#### `issue-sweeper.yml`

Weekly scan of open issues, closes resolved ones.

```yaml
on:
  schedule:
    - cron: "0 6 * * 1"    # Mon 6am UTC
  workflow_dispatch:
permissions:
  contents: read
  issues: write
  pull-requests: read
```

#### `cc-next-steps.yml`

Daily momentum analyzer, creates issues or PRs with suggested next actions.

```yaml
on:
  schedule:
    - cron: "0 5 * * *"    # Daily 5am UTC
  workflow_dispatch:
permissions:
  actions: read # daily run limit check lists workflow runs
  contents: write
  issues: write
  pull-requests: write
```

---

## Verifying Deployment

After adding callers to your repo, use the verification runbook at [VERIFICATION.md](VERIFICATION.md)
or run the e2e test script:

```bash
bash .github/scripts/verification/e2e-test.sh check-scheduled
bash .github/scripts/verification/e2e-test.sh issue-lifecycle JacobPEvans/my-repo
```
