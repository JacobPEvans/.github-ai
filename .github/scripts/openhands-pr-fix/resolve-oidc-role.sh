#!/usr/bin/env bash
# Resolve the OpenBao address and the per-repository GitHub write role for the OIDC token step.
set -euo pipefail
addr="${ADDR:-${OPENBAO_ADDR:-}}"
test -n "$addr" || { echo "::error::OPENBAO_ADDR is not set; the workflow reads its GitHub token from OpenBao" >&2; exit 1; }
echo "::add-mask::$addr"
echo "addr=$addr" >> "$GITHUB_OUTPUT"
echo "role=openhands-write-${OWNER,,}-${NAME,,}" >> "$GITHUB_OUTPUT"
