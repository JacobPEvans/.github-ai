# Utility Patterns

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
