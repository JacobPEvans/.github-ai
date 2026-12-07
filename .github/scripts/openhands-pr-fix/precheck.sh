#!/usr/bin/env bash
# Resolve the pull request number, check it out, and decide whether the fixer agent runs.
set -euo pipefail
if [[ "$PR_NUMBER" == "0" || -z "$PR_NUMBER" ]]; then
  if [[ -z "$HEAD_BRANCH" ]]; then
    echo "::error::Provide either pr or head_branch" >&2
    exit 1
  fi
  PR_NUMBER="$(gh pr view "$HEAD_BRANCH" --json number --jq .number)"
fi
printf 'pr_number=%s\n' "$PR_NUMBER" >> "$GITHUB_OUTPUT"
printf 'started_at=%s\n' "$(date -u +'%Y-%m-%dT%H:%M:%SZ')" >> "$GITHUB_OUTPUT"
gh pr checkout "$PR_NUMBER"
run_agent="$(gh pr view "$PR_NUMBER" --json state,isCrossRepository,mergeable,mergeStateStatus,statusCheckRollup,labels --jq '(.state == "OPEN" and .isCrossRepository == false) and (env.MANUAL == "true" or ((.mergeable == "CONFLICTING" or .mergeStateStatus == "DIRTY" or any(.statusCheckRollup[]?; (((.conclusion // "" | ascii_upcase) | IN("FAILURE", "ERROR", "TIMED_OUT", "CANCELLED", "ACTION_REQUIRED", "STARTUP_FAILURE")) or ((.state // "" | ascii_upcase) == "FAILURE")))) and all(.labels[]?; .name != "openhands:blocked")))')"
printf 'run_agent=%s\n' "$run_agent" >> "$GITHUB_OUTPUT"
