#!/usr/bin/env bash
# GNU timeout is available on the Linux runners used by Android CI.
set -euo pipefail
if (( $# < 4 )); then
  echo 'Usage: run-timed.sh LABEL TIMEOUT_SECONDS LOG_FILE COMMAND [ARGS...]' >&2
  exit 2
fi
label=$1
limit=$2
log_file=$3
shift 3
if [[ ! "$limit" =~ ^[1-9][0-9]*$ ]]; then
  echo 'TIMEOUT_SECONDS must be a positive integer.' >&2
  exit 2
fi
mkdir -p "$(dirname "$log_file")"
started=$SECONDS
finish() {
  result=$?
  trap - EXIT
  elapsed=$((SECONDS - started))
  printf 'stage=%s\nseconds=%s\nexit_code=%s\n' "$label" "$elapsed" "$result" > "${log_file}.timing"
  if [[ -n "${GITHUB_STEP_SUMMARY:-}" ]]; then
    printf '\n**%s:** %ss; exit code %s.\n' "$label" "$elapsed" "$result" >> "$GITHUB_STEP_SUMMARY"
  fi
  if (( result == 124 || result == 137 )); then
    echo "$label exceeded its ${limit}s limit; the check has failed." >&2
  fi
  exit "$result"
}
trap finish EXIT
# pipefail preserves the command's failure even when tee succeeds.
timeout --signal=TERM --kill-after=15s "${limit}s" "$@" 2>&1 | tee "$log_file"
