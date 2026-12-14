#!/usr/bin/env bash
# Trusted checkout only; fetch PR objects without checking out the PR.
set -euo pipefail
[[ $# == 3 ]] || exit 2
pr="$1"; base="$2"; head="$3"
[[ "$pr" =~ ^[1-9][0-9]*$ && "$base" =~ ^[0-9a-f]{40}$ && "$head" =~ ^[0-9a-f]{40}$ ]] || exit 2
[[ "$(git rev-parse HEAD)" == "$base" ]] || { echo "Trusted checkout mismatch." >&2; exit 2; }
ref="refs/remotes/pull/$pr/head"
git fetch --no-tags --no-recurse-submodules origin "refs/pull/$pr/head:$ref"
[[ "$(git rev-parse --verify "$ref^{commit}")" == "$head" ]] || { echo "PR head advanced." >&2; exit 2; }
if [[ -n "${GITHUB_OUTPUT:-}" ]]; then printf 'head_sha=%s\n' "$head" >> "$GITHUB_OUTPUT"; fi
