#!/usr/bin/env bash
# Runs the extra experiments E9-E11 and saves every output under results/extra-<timestamp>/.
# Usage (from this folder, with the three CDP_* variables exported):  bash run_extra.sh
set -u
TSX="npx --yes tsx"

for v in CDP_API_KEY_ID CDP_API_KEY_SECRET CDP_WALLET_SECRET; do
  if [ -z "${!v:-}" ]; then echo "$v is not set. Export it first."; exit 1; fi
done

OUT="results/extra-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$OUT"

stop_mocks() {
  for p in 4021 4023; do
    lsof -ti :"$p" 2>/dev/null | xargs kill 2>/dev/null || true
  done
}
trap stop_mocks EXIT
stop_mocks

section() { echo; echo "=== $1 ==="; }

{
  echo "date: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  echo "node: $(node --version)"
  npm ls @coinbase/cdp-sdk @x402/core @x402/fetch 2>&1
} 2>&1 | tee "$OUT/env.txt"

section "start mock sellers"
MODE=fail502 $TSX mock.ts > "$OUT/mock1.log" 2>&1 &
$TSX mock3.ts > "$OUT/mock3.log" 2>&1 &
sleep 6

section "E9 durable store: does the budget survive a restart?"
rm -f spend-ledger.jsonl
{
  MODE=seq N=4 $TSX durable.ts
  MODE=seq N=4 $TSX durable.ts
  echo "ledger entries after both processes: $(wc -l < spend-ledger.jsonl | tr -d ' ') (cap allows 2)"
} 2>&1 | tee "$OUT/e9_durable_restart.txt"

section "E10 two processes sharing one durable store (cumulative cap allows 1)"
for lat in 0 50; do
  for i in 1 2 3 4 5; do
    rm -f spend-ledger.jsonl; touch spend-ledger.jsonl
    START=$(( $(date +%s) * 1000 + 8000 ))
    CUM_CAP=10000 MODE=par N=5 LATENCY_MS=$lat START_AT=$START $TSX durable.ts > "$OUT/tmp_p1.txt" 2>&1 &
    p1=$!
    CUM_CAP=10000 MODE=par N=5 LATENCY_MS=$lat START_AT=$START $TSX durable.ts > "$OUT/tmp_p2.txt" 2>&1 &
    p2=$!
    wait $p1 $p2
    a1=$(tail -n 1 "$OUT/tmp_p1.txt" | sed 's/.*: //')
    a2=$(tail -n 1 "$OUT/tmp_p2.txt" | sed 's/.*: //')
    echo "latency=${lat}ms run=$i ledger entries=$(wc -l < spend-ledger.jsonl | tr -d ' ') (cap allows 1); authorizations per process: $a1 and $a2" | tee -a "$OUT/e10_two_processes.txt"
  done
done
rm -f "$OUT/tmp_p1.txt" "$OUT/tmp_p2.txt"

section "E11 layered controls (20 requests, 20 different payees)"
for cfg in per cum payee; do
  CONFIG=$cfg N=20 $TSX layered.ts 2>&1 | tee -a "$OUT/e11_layered.txt"
done

section "done"
echo "Outputs saved in $OUT"
