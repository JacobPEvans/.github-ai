#!/usr/bin/env bash
# Write the runner image's iterate skill, then the rendered prompt, into the step output.
set -euo pipefail
delimiter="OPENHANDS_$(openssl rand -hex 12)"
{ printf 'content<<%s\n' "$delimiter"; cat /opt/openhands/extensions/skills/iterate/SKILL.md; printf '\n\n%s\n%s\n' "$RENDERED_PROMPT" "$delimiter"; } >> "$GITHUB_OUTPUT"
