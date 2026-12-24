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
    uses: JacobPEvans/.github-ai/.github/workflows/issue-linker.yml@v4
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

**Caller**: a consumer caller on `pull_request: [synchronize]` and
`pull_request_review: [submitted]`. The run handles the pull request of the event.

**Token**: the `GITHUB_TOKEN` of the calling run with **contents: write** —
`pull-requests: write` alone is not enough for `resolveReviewThread`. GitHub can
still refuse a thread that a bot wrote (`Resource not accessible by integration`);
the job then warns about that thread and goes on.
