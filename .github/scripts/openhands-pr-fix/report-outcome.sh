#!/usr/bin/env bash
# Label the pull request with its outcome, post the run comment once, and fail unless the PR is mergeable or merged.
set -euo pipefail
outcome="$(gh pr view "$PR_NUMBER" --json state,mergeable,statusCheckRollup --jq 'if .state == "MERGED" then "merged" elif .mergeable == "MERGEABLE" and ([.statusCheckRollup[]? | select(((.conclusion // "" | ascii_upcase) | IN("FAILURE", "ERROR", "TIMED_OUT", "CANCELLED", "ACTION_REQUIRED", "STARTUP_FAILURE")))] | length == 0) then "mergeable" else "blocked" end')"
if [[ "$outcome" == mergeable ]]; then gh pr edit "$PR_NUMBER" --add-label openhands:mergeable; elif [[ "$outcome" == blocked ]]; then gh pr edit "$PR_NUMBER" --add-label openhands:blocked,needs:lead; fi
has_comment="$(gh pr view "$PR_NUMBER" --json comments --jq 'any(.comments[]?; ((.body // "") | contains("<!-- openhands-pr-fix -->")) and .createdAt > env.RUN_STARTED_AT)')"
if [[ "$has_comment" != true ]]; then gh pr comment "$PR_NUMBER" --body "$(printf '<!-- openhands-pr-fix -->\nOutcome: %s\nRun: %s' "$outcome" "$RUN_URL")"; fi
[[ "$outcome" == mergeable || "$outcome" == merged ]] || exit 1
