#!/usr/bin/env bash
# Run the requested PR-Agent tools against the router.
#
# Credentials reach Docker through environment variable names, not command
# arguments or files. Non-secret settings use an env file. The review and
# simplification prompts come from this workflow's central rubric.
#
# Env: BASE_URL API_KEY JOB_TOKEN MODEL MAX_TOKENS JOB_TIMEOUT_MINUTES RUBRIC_FILE
#      PR_URL RUN_REVIEW RUN_IMPROVE RUN_DESCRIBE
#      SETTINGS_FILE adds PR-Agent settings, one KEY=VALUE per line. With RESULT_FILE the review is written
#      to that file, only when it has a finding, and SETTINGS_FILE has to turn publishing off.
#      Verdict mode (VERDICT=true) also needs HEAD_SHA REPOSITORY and reads GITHUB_API_URL.
set -euo pipefail

# shellcheck source-path=SCRIPTDIR
# shellcheck source=.github/scripts/shared/mask-router-url.sh
. "$(dirname "$0")/../shared/mask-router-url.sh"

: "${BASE_URL:?BASE_URL is required}"
: "${API_KEY:?API_KEY is required}"
: "${JOB_TOKEN:?JOB_TOKEN is required}"
: "${RUBRIC_FILE:?RUBRIC_FILE is required}"
: "${PR_URL:?PR_URL is required}"

# Verdict mode reads the check run that PR-Agent publishes for this head commit.
if [ "${VERDICT:-false}" = "true" ]; then
  : "${HEAD_SHA:?HEAD_SHA is required when VERDICT is true}"
  : "${REPOSITORY:?REPOSITORY is required when VERDICT is true}"
fi

# Pinned by digest as well as tag: the tag is mutable, and a review's behaviour
# should change only when this line does. Renovate tracks the tag.
image="pragent/pr-agent:0.51.0@sha256:efc0620032694a336ab3d66720fed59507f5098c0a403244e200b1d976538007"

reviewer_instructions="$(python3 -c 'import sys, tomllib; print(tomllib.load(open(sys.argv[1], "rb"))["pr_reviewer"]["extra_instructions"], end="")' "$RUBRIC_FILE")"
suggestion_instructions="$(python3 -c 'import sys, tomllib; print(tomllib.load(open(sys.argv[1], "rb"))["pr_code_suggestions"]["extra_instructions"], end="")' "$RUBRIC_FILE")"
export PR_REVIEWER__EXTRA_INSTRUCTIONS="$reviewer_instructions"
export PR_CODE_SUGGESTIONS__EXTRA_INSTRUCTIONS="$suggestion_instructions"

env_file="$(mktemp)"
trap 'rm -f "$env_file"' EXIT

# --env-file parses KEY=VALUE literally: no quoting, no interpolation, and a
# quote character would become part of the value.
{
  echo "CONFIG__MODEL=openai/${MODEL:?MODEL is required}"
  # The built-in fallback list names a vendor model this key cannot reach, so
  # leaving it at its default turns the first model error into an auth error.
  # The role carries its own fallback chain on the router; nothing to add.
  echo "CONFIG__FALLBACK_MODELS=[]"
  echo "CONFIG__CUSTOM_MODEL_MAX_TOKENS=${MAX_TOKENS:?MAX_TOKENS is required}"
  # Exactly one request per model call. The router bounds a request and
  # walks the role's ladder itself; a Gateway Timeout from it is final, and a
  # client-side replay is a second full walk. PR-Agent 0.45.0 replays a
  # timed-out call on the same model unless told not to, and its completion
  # client retries underneath unless capped. Reserve 60 seconds:
  # 5 minutes * 60 seconds - 60 seconds = 240 seconds.
  # The client deadline has to be a number: the
  # settings loader's null token does not survive PR-Agent's own environment
  # replay (it re-reads the environment with casting off once it applies repo
  # settings), so it reaches the completion client as a literal string and
  # the request fails before it is sent.
  echo "CONFIG__AI_TIMEOUT=$(( ${JOB_TIMEOUT_MINUTES:?JOB_TIMEOUT_MINUTES is required} * 60 - 60 ))"
  echo "CONFIG__RETRY_SAME_MODEL_ON_TIMEOUT=false"
  echo "CONFIG__NUM_RETRIES=0"
  # Without this a tool that fails internally still exits 0, which is the
  # silent-green failure this whole workflow exists to remove.
  echo "CONFIG__PROPAGATE_TOOL_ERRORS=true"
  echo "PR_REVIEWER__PERSISTENT_COMMENT=true"
  # Findings with a fix and all suggestions become changes that one click accepts.
  echo "PR_CODE_SUGGESTIONS__COMMITTABLE_CODE_SUGGESTIONS=true"
  # Review labels would need issues: write to create a label that is missing.
  echo "PR_REVIEWER__ENABLE_REVIEW_LABELS_SECURITY=false"
  echo "PR_REVIEWER__ENABLE_REVIEW_LABELS_EFFORT=false"
  # The merge verdict is published as the check run that verdict mode reads back.
  if [ "${VERDICT:-false}" = "true" ]; then
    echo "PR_REVIEWER__REQUIRE_MERGE_RECOMMENDATION=true"
    echo "PR_REVIEWER__REQUIRE_RISK_ASSESSMENT=true"
    echo "PR_REVIEWER__PUBLISH_MERGE_RECOMMENDATION_STATUS=true"
  fi
  if [ -n "${SETTINGS_FILE:-}" ]; then cat "$SETTINGS_FILE"; fi
} > "$env_file"
export OPENAI__KEY="$API_KEY"
export OPENAI__API_BASE="$BASE_URL"
export GITHUB__USER_TOKEN="$JOB_TOKEN"

tools=""
[ "${RUN_REVIEW:-false}" = "true" ] && tools="${tools} review"
[ "${RUN_IMPROVE:-false}" = "true" ] && tools="${tools} improve"
[ "${RUN_DESCRIBE:-false}" = "true" ] && tools="${tools} describe"

if [ -z "${tools// /}" ]; then
  echo "No tool selected: enable at least one of review, improve, describe." >&2
  exit 1
fi

log="$(mktemp)"
container="pr-agent-$$-$RANDOM"
trap 'rm -f "$env_file" "$log"; [ -z "${RESULT_FILE:-}" ] || docker rm -f "$container" >/dev/null 2>&1 || true' EXIT

# The Docker daemon does not see this job's files, so a result is copied out of the stopped container.
keep=(--rm) output=()
if [ -n "${RESULT_FILE:-}" ]; then
  keep=(--name "$container")
  output=(--output /tmp/review.md --json-output /tmp/review.json)
fi

run_tool() {
  if [ -n "${RESULT_FILE:-}" ]; then docker rm -f "$container" >/dev/null 2>&1 || true; fi
  docker run "${keep[@]}" --env-file "$env_file" \
    --env OPENAI__KEY --env OPENAI__API_BASE --env GITHUB__USER_TOKEN \
    --env PR_REVIEWER__EXTRA_INSTRUCTIONS \
    --env PR_CODE_SUGGESTIONS__EXTRA_INSTRUCTIONS \
    "$image" ${output[@]+"${output[@]}"} --pr_url "$PR_URL" "$1" 2>&1 | tee "$log"
}
# PR-Agent 0.45.0 exits 0 whatever happened; a failed request is logged as
# exactly this line. Fixed upstream in qodo-ai/pr-agent#3368 — drop this
# check once the pinned image carries it.
failed() { grep -q "Failed to process the command\." "$log"; }
gateway_reason() { bash "$(dirname "$0")/../shared/gateway-failure.sh" classify "$log"; }

# Reads the PR Agent - Review check run for the head commit and maps its
# conclusion to the job result. Anything other than success or neutral fails.
verdict_gate() {
  local body status conclusion
  body="$(mktemp)"
  status="$(curl -sS -o "$body" -w '%{http_code}' \
    -H @<(printf 'Authorization: Bearer %s\n' "$JOB_TOKEN") \
    -H 'Accept: application/vnd.github+json' \
    "${GITHUB_API_URL:-https://api.github.com}/repos/$REPOSITORY/commits/$HEAD_SHA/check-runs?check_name=PR%20Agent%20-%20Review")" || true
  conclusion="$(python3 -c '
import json, sys
runs = json.load(open(sys.argv[1])).get("check_runs", [])
runs.sort(key=lambda r: r.get("completed_at") or r.get("started_at") or "", reverse=True)
print(runs[0].get("conclusion") or "" if runs else "")
' "$body")" || conclusion=""
  rm -f "$body"
  case "$conclusion" in
    success | neutral)
      echo "PR Agent verdict: $conclusion"
      exit 0
      ;;
    failure)
      echo "::error::PR Agent verdict: changes required"
      exit 1
      ;;
    *)
      echo "::error::PR Agent verdict was not published (HTTP ${status:-000})"
      exit 1
      ;;
  esac
}

for tool in $tools; do
  echo "::group::pr-agent $tool"
  run_tool "$tool"
  # Retries are for fast gateway failures only: they fit inside the job cap,
  # while a second walk of the router's ladder does not.
  for delay in 15 30; do
    if ! failed || ! [[ "$(gateway_reason)" =~ ^(connection|rate-limited|gateway-error)$ ]] ||
      [ "$SECONDS" -gt $(( JOB_TIMEOUT_MINUTES * 30 )) ]; then
      break
    fi
    sleep "$delay"
    run_tool "$tool"
  done
  echo "::endgroup::"
  if failed; then
    # A router, budget or 429 failure is not a review finding: the job fails and
    # the following steps post an "AI review not performed" check run and an ops
    # alert. The remaining tools would hit the same refusal, so they are not run.
    reason="$(gateway_reason)"
    if [ -n "$reason" ]; then
      echo "$reason" > gateway-reason.txt
      echo "::error::pr-agent $tool: router gateway failure ($reason); review not performed."
      exit 1
    fi
    echo "::error::pr-agent $tool failed; nothing was posted."
    exit 1
  fi
done

if [ -n "${RESULT_FILE:-}" ]; then
  docker cp "$container:/tmp/review.json" "$RESULT_FILE.json"
  findings="$(python3 -c 'import json, sys; print(len(json.load(open(sys.argv[1]))["review"]["key_issues_to_review"]))' "$RESULT_FILE.json")"
  echo "Findings: $findings"
  if [ "$findings" -gt 0 ]; then docker cp "$container:/tmp/review.md" "$RESULT_FILE"; fi
fi

if [ "${VERDICT:-false}" = "true" ]; then
  verdict_gate
fi
