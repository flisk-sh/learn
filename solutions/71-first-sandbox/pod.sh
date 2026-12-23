#!/usr/bin/env bash
# Start a pod, run one command in it, and stop it. Keys come from the environment. They are never written in this file.
set -euo pipefail

: "${FLEET_KEY:?Set FLEET_KEY first. It is a key made at fleet.flisk.si}"
API="${FLEET_API:-https://fleet.flisk.si/v1}"

headers=(-H "Authorization: Bearer $FLEET_KEY")
# Demo pods are simulated: no machine and no provider account.
[[ -n "${FLEET_DEMO:-}" ]] && headers+=(-H "X-Demo-Key: demo")
# One provider's own key, as a whole header, for example PROVIDER_HEADER="X-E2B-Key: $E2B_API_KEY"
[[ -n "${PROVIDER_HEADER:-}" ]] && headers+=(-H "$PROVIDER_HEADER")

field() { node -p "JSON.parse(require('fs').readFileSync(0, 'utf8'))$1"; }

pod=$(curl --proto '=https' -fsS -X POST "$API/pods" "${headers[@]}" -d '{"cpu":2,"ram":4}' | field .id)
# Whatever happens next, stop the pod: a running pod costs money.
stop_pod() { curl --proto '=https' -fsS -X DELETE "$API/pods/$pod" "${headers[@]}" > /dev/null && echo "stopped"; }
trap stop_pod EXIT

curl --proto '=https' -fsS -X POST "$API/pods/$pod/run" "${headers[@]}" -d '{"command":"uname -a"}' | field .stdout
