#!/usr/bin/env bash
# Resolve the caller repository identity and address for OIDC login.
set -euo pipefail
for proxy in HTTP_PROXY HTTPS_PROXY ALL_PROXY http_proxy https_proxy all_proxy NODE_USE_ENV_PROXY GLOBAL_AGENT_HTTP_PROXY GLOBAL_AGENT_HTTPS_PROXY; do
  if [[ -n "${!proxy:-}" ]]; then
    echo "::error::Credential requests require a direct connection" >&2
    exit 1
  fi
done
addr="${ADDR:-${OPENBAO_ADDR:-}}"
if [[ ! "${TARGET:-}" =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]] || [[ "$TARGET" != "${CANONICAL_REPOSITORY:-}" ]]; then
  echo "::error::OIDC target must equal the calling repository" >&2
  exit 1
fi
if [[ ! "${REPOSITORY_ID:-}" =~ ^[1-9][0-9]*$ ]]; then
  echo "::error::A numeric calling repository ID is required" >&2
  exit 1
fi
if [[ ! "$addr" =~ ^https://[A-Za-z0-9.-]+(:[0-9]+)?/?$ ]]; then
  echo "::error::OPENBAO_ADDR must be an HTTPS origin" >&2
  exit 1
fi
{
  printf 'addr=%s\n' "$addr"
  printf 'role=openhands-write-repo-%s\n' "$REPOSITORY_ID"
} >> "$GITHUB_OUTPUT"
