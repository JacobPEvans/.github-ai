#!/usr/bin/env bash
# Runs this repository's unit tests. The Tests workflow and the Merge Gate's Repo Tests check both call this
# script, so the prompt catalog ref and the test command are defined once. Bun dependencies must already be
# installed.
set -euo pipefail

# The catalog is public and read anonymously. Its ref lives once, in the checkout-prompts composite action.
CATALOG_REPO="https://github.com/jpe-ai-agents/ai-llm-prompts.git"
CATALOG_DIR=".ai-llm-prompts"

cd "$(dirname "${BASH_SOURCE[0]}")/../../.."

CATALOG_REF="$(sed -n 's/^ *ref: \(v[0-9][0-9]*\)$/\1/p' .github/actions/checkout-prompts/action.yml)"
[[ -n $CATALOG_REF ]] || { echo "no catalog ref in checkout-prompts" >&2; exit 1; }

rm -rf -- "$CATALOG_DIR"
git clone --quiet --filter=blob:none --no-checkout "$CATALOG_REPO" "$CATALOG_DIR"
git -C "$CATALOG_DIR" sparse-checkout set --cone automation
git -C "$CATALOG_DIR" checkout --quiet --detach "$CATALOG_REF"

bun test
