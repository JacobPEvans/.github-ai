#!/usr/bin/env bash
# Write what a semantic review found missing into the pull request's description.
#
# LINES_FILE holds one Markdown line per missing change (semantic-gaps.sh). They go into a marked section at the end of
# the description, and omitted_behavior passes in RESPONSE_FILE because the description now says it. A wrong sentence,
# more than ten lines, or a token that may not write (a fork) leaves the verdict and the description as they are. The
# section always holds the last review's lines only: the review reads the description without it, and a review that
# misses nothing removes it.
#
# The edit uses the job's GITHUB_TOKEN, whose events start no workflow run.
set -euo pipefail

: "${LINES_FILE:?LINES_FILE is required}"
: "${RESPONSE_FILE:?RESPONSE_FILE is required}"
: "${PR_API_URL:?PR_API_URL is required}"

if jq -e 'any(.findings[]; .check == "claim_mismatch" and .result == "fail")' "$RESPONSE_FILE" > /dev/null ||
  [ "$(wc -l < "$LINES_FILE")" -gt 10 ]; then
  echo "The description stays as it is."
  exit 0
fi

update="$(mktemp "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/description.XXXXXXXX")"
trap 'rm -f -- "$update"' EXIT

if ! gh api "$PR_API_URL" | jq --rawfile lines "$LINES_FILE" '
  (.body // "") as $old
  | ($old | sub("\\s*<!-- semantic-review:added -->[\\s\\S]*<!-- /semantic-review:added -->"; "")) as $own
  | (if $lines == "" then $own else
      $own + "\n\n<!-- semantic-review:added -->\n## Also in this change\n\n_Added by the semantic review, from the diff._\n\n"
      + $lines + "<!-- /semantic-review:added -->" end) as $new
  | if $new == $old then empty else {body: $new} end
' > "$update"; then
  echo "::warning::Could not read the description; the verdict stays."
  exit 0
fi

if [ -s "$update" ] && ! gh api -X PATCH "$PR_API_URL" --input "$update" --silent; then
  echo "::warning::Could not write the description; the verdict stays."
  exit 0
fi
[ -s "$LINES_FILE" ] || exit 0

completed="$(jq '
  .summary = "The review added the missing lines to the description."
  | (.findings[] | select(.result == "fail")) |= (.result = "pass" | .detail = "added to the description: " + .detail)
' "$RESPONSE_FILE")"
printf '%s\n' "$completed" > "$RESPONSE_FILE"
