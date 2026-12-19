# Utility Patterns

## Issue Linker Consumer Caller

The `issue-linker` workflow runs when PRs are opened or merged. Consumer repos should call it with both trigger types and inline `if:` conditions:

```yaml
name: PR Issue Linker
on:
  pull_request:
    types: [opened, closed]
    branches: [main]
permissions:
  contents: read
  issues: write
  pull-requests: write
jobs:
  link-issues:
    if: >-
      !contains(github.event.pull_request.labels.*.name, 'ai:skip-review') &&
      (
        (github.event.action == 'opened' && !github.event.pull_request.draft) ||
        (github.event.action == 'closed' && github.event.pull_request.merged == true)
      )
    uses: JacobPEvans/.github-ai/.github/workflows/issue-linker.yml@v1
    secrets: inherit
```

The `if:` condition handles two trigger modes:

- **Link mode** (`opened`): Runs when a non-draft PR is opened, linking issues and posting reviews for related issues
- **Close mode** (`closed` + `merged`): Runs when a PR merges, closing resolved issues with a reference comment

The gate script (`check-eligibility.js`) additionally skips runs when no open issues exist or when a dedup marker is already present.

---

## Non-AI Utility Workflow Pattern

Not every reusable workflow needs Claude. When the job is deterministic
(GraphQL mutations, notifications, labeling), a plain `actions/github-script`
workflow is cheaper, faster, and immune to AI-token limits. Current member: `review-thread-resolver.yml`.

**Review Thread Resolver** (`review-thread-resolver.yml`) exists because the
org branch ruleset enforces `required_review_thread_resolution`: bot reviewers
(gemini-code-assist, Copilot) leave review threads — including failed-run
notices — that block merges until someone manually runs a
`resolveReviewThread` GraphQL mutation per thread.

**Safety invariant**: a thread is only ever auto-resolved when EVERY comment
in it was authored by an allow-listed bot (`__typename == 'Bot'`, login in
`bot_reviewers`) AND the thread is either outdated (code changed underneath
it) or matches `failure_patterns`. One human reply anywhere means the thread
is never touched. Substantive bot feedback that is still current also
survives — responding to that is `cc-pr-review-responder`'s job, not this
workflow's.

**Two modes**:

- *Single PR* — consumer caller on `pull_request: [synchronize]` +
  `pull_request_review: [submitted]` for instant cleanup.
- *Org sweep* — the hub's `dogfood-review-thread-sweep.yml` runs hourly over
  the repos in the `AI_SWEEP_REPOS` Actions variable, or the inline list of
  this owner's repositories when the variable is unset. Consumer repos need
  **zero files** for sweep coverage.

**Token requirement** (hard-won): `resolveReviewThread` requires a token with
**Contents read-write** — `pull-requests: write` alone is not enough — and the
default `GITHUB_TOKEN` is often rejected (`Resource not accessible by
integration`) for bot-authored threads in non-interactive runs. The workflow
mints a GitHub App installation token from `GH_APP_CLAUDE_BOT_ID` /
`GH_APP_CLAUDE_BOT_PRIVATE_KEY` when available (org-wide in sweep mode) and
falls back to `GITHUB_TOKEN` with a per-thread warning instead of a run
failure.
