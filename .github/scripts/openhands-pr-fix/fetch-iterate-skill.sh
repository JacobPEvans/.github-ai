#!/usr/bin/env bash
# Download the pinned iterate skill and write it with the rendered prompt into the step output.
set -euo pipefail
curl -fsSL --retry 2 -o "$RUNNER_TEMP/openhands-iterate-skill.md" "$ITERATE_SKILL_URL"
delimiter="OPENHANDS_$(openssl rand -hex 12)"
{ printf 'content<<%s\n' "$delimiter"; cat "$RUNNER_TEMP/openhands-iterate-skill.md"; printf '\n\n%s\n%s\n' "$RENDERED_PROMPT" "$delimiter"; } >> "$GITHUB_OUTPUT"
