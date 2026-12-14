#!/usr/bin/env bash
# Detection on every pushed branch, including the actual landed main commits.
set -euo pipefail
[[ $# == 3 ]] || { echo "Usage: $0 <before-sha> <after-sha> <reviewed-bootstrap-sha>" >&2; exit 2; }
before="$1"; after="$2"; anchor="$3"
zero=0000000000000000000000000000000000000000
for sha in "$before" "$after" "$anchor"; do [[ "$sha" =~ ^[0-9a-f]{40}$ ]] || exit 2; done
if [[ "$after" == "$zero" ]]; then echo "Deleted branch: no introduced commits to scan."; exit 0; fi
[[ "$(git rev-parse HEAD)" == "$after" ]] || { echo "Push checkout does not match event SHA." >&2; exit 2; }
[[ "$(git rev-parse --is-shallow-repository)" == false ]] || { echo "Full history required." >&2; exit 2; }
base="$before"
if [[ "$before" == "$zero" ]]; then base="$anchor"; fi
if ! git cat-file -e "$base^{commit}" 2>/dev/null; then
  git fetch --no-tags --no-recurse-submodules origin "$base" || { echo "Missing previous commit; scan cannot be proven." >&2; exit 2; }
fi
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
exec bash "$root/check_commit_attribution.sh" "$base" "$after"
