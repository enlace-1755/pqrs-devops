#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${E2E_BASE_URL:-http://localhost:8088}"
TIMEOUT_SECONDS="${E2E_WAIT_TIMEOUT:-240}"
INTERVAL_SECONDS="${E2E_WAIT_INTERVAL:-3}"

is_ready() {
  curl -fsS -o /dev/null "${BASE_URL}/api" 2>/dev/null &&
    curl -fsS -o /dev/null "${BASE_URL}/" 2>/dev/null
}

elapsed=0
while ! is_ready; do
  if [ "${elapsed}" -ge "${TIMEOUT_SECONDS}" ]; then
    echo "El stack E2E no respondió en ${TIMEOUT_SECONDS}s (${BASE_URL})." >&2
    exit 1
  fi
  sleep "${INTERVAL_SECONDS}"
  elapsed=$((elapsed + INTERVAL_SECONDS))
done

echo "Stack E2E disponible en ${BASE_URL}"
