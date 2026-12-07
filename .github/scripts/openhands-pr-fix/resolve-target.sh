#!/usr/bin/env bash
# Validate the target repository (owner/name) and publish its parts as step outputs.
set -euo pipefail
if [[ ! "$TARGET" =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]]; then
  echo "::error::Invalid repository target; expected owner/name" >&2
  exit 1
fi
owner="${TARGET%%/*}"
name="${TARGET#*/}"
{
  printf 'repository=%s\n' "$TARGET"
  printf 'owner=%s\n' "$owner"
  printf 'name=%s\n' "$name"
} >> "$GITHUB_OUTPUT"
