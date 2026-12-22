#!/usr/bin/env bash
# Fail the release-highlights job when the agent step did, and name the cause.
#
#   gateway_class set:     the agent action already reported it
#   elapsed >= DEADLINE:   reported here as deadline-exceeded
#   elapsed <  DEADLINE:   any other error
#
# Env: GATEWAY_CLASS STARTED DEADLINE_SECONDS JOB_NAME
#      CHECK_TOKEN_CAUSE CHECK_HEAD_SHA NTFY_BASE_URL RUN_URL
set -euo pipefail

if [ -n "${GATEWAY_CLASS:-}" ]; then
  echo "::error::Release highlights not written: gateway unavailable ($GATEWAY_CLASS)."
  exit 1
fi

if [ $(( $(date +%s) - STARTED )) -lt "${DEADLINE_SECONDS:-180}" ]; then
  echo "::error::Release highlights agent failed for a reason other than the router, a budget or the deadline."
  exit 1
fi

bash "$(dirname "$0")/../shared/gateway-failure.sh" report "$JOB_NAME" deadline-exceeded
