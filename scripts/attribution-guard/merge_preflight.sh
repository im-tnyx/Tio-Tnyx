#!/usr/bin/env bash
# Read-only helper. Never invokes a GitHub merge endpoint.
set -euo pipefail
[[ $# == 3 ]] || { echo "Usage: $0 <live-base-sha> <reviewed-head-sha> <exact-message-file>" >&2; exit 2; }
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
bash "$root/check_attribution_base_freshness.sh" "$1" "$2"
bash "$root/check_commit_attribution.sh" "$1" "$2"
bash "$root/check_commit_attribution.sh" --message-file "$3"
echo "Attribution preflight passed for the supplied exact message. Owner must still verify required checks and unchanged refs before squash."
