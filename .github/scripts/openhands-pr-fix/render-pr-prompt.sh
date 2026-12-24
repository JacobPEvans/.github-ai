#!/usr/bin/env bash
# Collect the pull request facts and render the fixer prompt into the step output.
set -euo pipefail
IFS=$'\t' read -r BASE_BRANCH HEAD_BRANCH PR_URL <<< "$(gh pr view "$PR_NUMBER" --json baseRefName,headRefName,url --jq '[.baseRefName, .headRefName, .url] | @tsv')"
PR_FACTS="$(printf 'Repository: %s\nPull request number: %s\nPull request URL: %s\nBase branch: %s\nHead branch: %s\nTime limit: %s minutes\nRun URL: %s\nPublish command: bash .ai-workflows/.github/scripts/openhands-pr-fix/publish.sh %q\n' "$REPOSITORY" "$PR_NUMBER" "$PR_URL" "$BASE_BRANCH" "$HEAD_BRANCH" "$TIME_LIMIT" "$RUN_URL" "$HEAD_BRANCH")"
export PR_FACTS
bash "$GITHUB_WORKSPACE/.ai-workflows/.github/scripts/render-prompt.sh" "$GITHUB_WORKSPACE/.ai-llm-prompts/automation/ai-workflows-pr-fix.md" PR_FACTS
