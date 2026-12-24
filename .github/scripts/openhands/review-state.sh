#!/usr/bin/env bash
# Prints the state of the newest submitted review by REVIEWER on HEAD_SHA: NONE, COMMENTED, APPROVED,
# CHANGES_REQUESTED or DISMISSED. The review job retries on NONE and the verdict job fails on it.
# Findings belong in line comments. A review whose text has more lines with a severity mark than the review has line
# comments, or that has neither a line comment nor the words "No findings", is NONE. The count is per line, because one
# line can hold a tally of all marks. A dismissed review keeps its state: a person overrode it.
set -euo pipefail

: "${GH_TOKEN:?}" "${REPOSITORY:?}" "${PR_NUMBER:?}" "${HEAD_SHA:?}" "${REVIEWER:?}"
export HEAD_SHA REVIEWER

reviews="repos/$REPOSITORY/pulls/$PR_NUMBER/reviews"
newest=$(gh api "$reviews?per_page=100" --jq \
  '[.[] | select(.user.login == env.REVIEWER and .commit_id == env.HEAD_SHA and .state != "PENDING")] | last // empty
   | (.body // "") as $text
   | [.id, .state, ([$text | splits("\n") | select(test("🔴|🟠|🟡"))] | length), ($text | test("No findings"))] | @tsv')
[ -n "$newest" ] || { echo NONE; exit 0; }
IFS=$'\t' read -r id state marks clean <<<"$newest"

if [ "$state" != DISMISSED ]; then
  comments=$(gh api "$reviews/$id/comments?per_page=100" --jq length)
  if [ "$comments" -lt "$marks" ] || { [ "$comments" -eq 0 ] && [ "$clean" = false ]; }; then
    state=NONE
  fi
fi
echo "$state"
