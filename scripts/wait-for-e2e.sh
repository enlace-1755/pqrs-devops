#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${E2E_BASE_URL:-http://localhost:14000}"
API_URL="${E2E_API_URL:-http://localhost:13000/api}"
TIMEOUT_SECONDS="${E2E_WAIT_TIMEOUT:-240}"
INTERVAL_SECONDS="${E2E_WAIT_INTERVAL:-3}"
REQUEST_TIMEOUT_SECONDS="${E2E_REQUEST_TIMEOUT:-5}"

last_api_result="not checked"
last_frontend_result="not checked"

probe() {
  local url="$1"
  local result

  # Jenkins may define HTTP_PROXY/HTTPS_PROXY for outbound traffic. The E2E
  # service name is only reachable on Docker's private network, so bypass any
  # configured proxy for these internal health checks.
  if result=$(curl --noproxy '*' --silent --show-error --connect-timeout 3 \
    --max-time "${REQUEST_TIMEOUT_SECONDS}" \
    --output /dev/null --write-out '%{http_code}' "${url}" 2>&1); then
    printf '%s' "${result}"
  else
    printf 'curl error: %s' "${result}"
  fi
}

is_successful_http_result() {
  [[ "$1" =~ ^[23][0-9]{2}$ ]]
}

is_ready() {
  last_api_result=$(probe "${API_URL}")
  last_frontend_result=$(probe "${BASE_URL}/")

  is_successful_http_result "${last_api_result}" &&
    is_successful_http_result "${last_frontend_result}"
}

elapsed=0
while ! is_ready; do
  if [ "${elapsed}" -ge "${TIMEOUT_SECONDS}" ]; then
    echo "El stack E2E no respondió en ${TIMEOUT_SECONDS}s (${BASE_URL})." >&2
    echo "API (${API_URL}): ${last_api_result}" >&2
    echo "Frontend (${BASE_URL}/): ${last_frontend_result}" >&2
    exit 1
  fi
  sleep "${INTERVAL_SECONDS}"
  elapsed=$((elapsed + INTERVAL_SECONDS))
done

echo "Stack E2E disponible en ${BASE_URL}"
