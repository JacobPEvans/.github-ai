#!/usr/bin/env bash
# Publish the local commits to a pull request branch as commits that GitHub signs.
# Usage: publish.sh <branch>. Needs GH_TOKEN and an origin remote that may write.
# GitHub signs a commit that an App creates through the API, and none that it pushes with git. It signs only when the
# request names no author, so the App is the author.
set -euo pipefail
branch="${1:?usage: publish.sh <branch>}"

git fetch -q origin
if ! git merge-base --is-ancestor "origin/$branch" HEAD; then
  echo "origin/$branch has commits that are missing here. Run: git merge origin/$branch" >&2
  exit 1
fi
if [[ "$(git rev-parse HEAD)" == "$(git rev-parse "origin/$branch")" ]]; then
  echo "Nothing to publish: commit the change first." >&2
  exit 1
fi

# The API needs the files on GitHub first. This ref is no branch, so it holds them without changing one.
ref="refs/openhands/publish-${GITHUB_RUN_ID:-$$}"
git push -q --force origin "HEAD:$ref"
trap 'git push -q origin ":$ref"' EXIT

# A parent that is not in the list is already on GitHub and keeps its id.
declare -A signed
head="$(git rev-parse "origin/$branch")"
for commit in $(git rev-list --reverse --topo-order HEAD --not --remotes=origin); do
  parents=()
  for parent in $(git rev-parse "$commit^@"); do parents+=(-f "parents[]=${signed[$parent]:-$parent}"); done
  head="$(gh api "repos/{owner}/{repo}/git/commits" -f "message=$(git log -1 --format=%B "$commit")" \
    -f "tree=$(git rev-parse "$commit^{tree}")" "${parents[@]}" --jq .sha)"
  signed[$commit]="$head"
done

# Without force, GitHub refuses the update when the branch has moved.
gh api -X PATCH "repos/{owner}/{repo}/git/refs/heads/$branch" -f "sha=$head" -F force=false --silent
git fetch -q origin
git reset -q --soft "$head"
echo "Published $head to $branch"
