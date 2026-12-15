#!/usr/bin/env bash
# Detection on every pushed branch, including the actual landed main commits.
set -euo pipefail
export GIT_NO_REPLACE_OBJECTS=1
[[ $# == 2 ]] || { echo "Usage: $0 <before-sha> <after-sha>" >&2; exit 2; }
before="$1"; after="$2"
zero=0000000000000000000000000000000000000000
for sha in "$before" "$after"; do
  [[ "$sha" =~ ^[0-9a-f]{40}$ ]] || { echo "Invalid push SHA." >&2; exit 2; }
done
if [[ "$after" == "$zero" ]]; then
  [[ "$before" != "$zero" ]] || { echo "Invalid deletion event." >&2; exit 2; }
  echo "Deleted branch: no introduced commits to scan."
  exit 0
fi
[[ "$(git rev-parse HEAD)" == "$after" ]] || { echo "Push checkout does not match event SHA." >&2; exit 2; }
[[ "$(git rev-parse --is-shallow-repository)" == false ]] || { echo "Full history required." >&2; exit 2; }
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
if [[ "$before" == "$zero" ]]; then
  echo "New branch: auditing all reachable history, including every root."
  exec bash "$root/check_commit_attribution.sh" --root-inclusive "$after"
fi
if ! git cat-file -e "$before^{commit}" 2>/dev/null; then
  git fetch --no-tags --no-recurse-submodules origin "$before" || { echo "Missing previous commit; scan cannot be proven." >&2; exit 2; }
  git cat-file -e "$before^{commit}" 2>/dev/null || { echo "Previous commit unavailable after fetch." >&2; exit 2; }
fi
# Only exit 1 means unrelated/non-fast-forward history; Git errors must not be
# mistaken for a history replacement or a successful audit.
ancestry=0
git merge-base --is-ancestor "$before" "$after" || ancestry=$?
case "$ancestry" in
  0)
    echo "Fast-forward push: auditing introduced commits."
    exec bash "$root/check_commit_attribution.sh" "$before" "$after"
    ;;
  1)
    echo "Non-fast-forward history replacement detected; auditing all reachable history including roots. This does not authorize a rewrite."
    exec bash "$root/check_commit_attribution.sh" --root-inclusive "$after"
    ;;
  *)
    echo "Cannot determine push ancestry; audit failed closed." >&2
    exit 2
    ;;
esac
