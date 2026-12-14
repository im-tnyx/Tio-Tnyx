#!/usr/bin/env bash
# Full-history detection for an exact main snapshot (scheduled or manual).
set -euo pipefail
export GIT_NO_REPLACE_OBJECTS=1
if [[ $# != 3 ]]; then
  echo "Usage: $0 <event-ref> <reviewed-bootstrap-sha> <head-sha>" >&2
  exit 2
fi
ref="$1"; anchor="$2"; head="$3"
if [[ "$ref" != refs/heads/main ]]; then
  echo "Catch-up audit requires refs/heads/main." >&2
  exit 2
fi
if [[ ! "$anchor" =~ ^[0-9a-f]{40}$ || ! "$head" =~ ^[0-9a-f]{40}$ ]]; then
  echo "Invalid catch-up audit SHA." >&2
  exit 2
fi
if [[ "$(git rev-parse --is-shallow-repository)" != false ]]; then
  echo "Catch-up audit requires full history." >&2
  exit 2
fi
if [[ "$(git rev-parse --verify HEAD)" != "$head" ]]; then
  echo "Catch-up checkout does not match event SHA." >&2
  exit 2
fi
if ! git cat-file -e "$anchor^{commit}" 2>/dev/null || ! git cat-file -e "$head^{commit}" 2>/dev/null; then
  echo "Missing catch-up anchor or head." >&2
  exit 2
fi
if ! git merge-base --is-ancestor "$anchor" "$head"; then
  echo "Reviewed bootstrap is not an ancestor of the main snapshot." >&2
  exit 2
fi
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
echo "Auditing main snapshot from $anchor to $head."
exec bash "$root/check_commit_attribution.sh" "$anchor" "$head"
