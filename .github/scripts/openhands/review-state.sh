#!/usr/bin/env bash
# Prints the state of the newest submitted review by REVIEWER on HEAD_SHA: NONE, COMMENTED, APPROVED,
# CHANGES_REQUESTED or DISMISSED. The review job retries on NONE and the verdict job fails on it.
set -euo pipefail

: "${GH_TOKEN:?}" "${REPOSITORY:?}" "${PR_NUMBER:?}" "${HEAD_SHA:?}" "${REVIEWER:?}"
export HEAD_SHA REVIEWER

gh api "repos/$REPOSITORY/pulls/$PR_NUMBER/reviews?per_page=100" --jq \
  '[.[] | select(.user.login == env.REVIEWER and .commit_id == env.HEAD_SHA and .state != "PENDING")] | last | .state // "NONE"'
