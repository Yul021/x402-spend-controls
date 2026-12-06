# Results index

Raw outputs for every experiment. SDK version: @coinbase/cdp-sdk 1.62.0.

Runs of `run_all.sh`: `results/20261116-203508` (first archived rerun) and `results/20261205-202913` (second archived rerun). Run of `run_extra.sh`: `results/extra-20261205-201625`.

| Experiment | Output file |
| --- | --- |
| E1 defaults | `e1_defaults.txt` (both archived reruns) |
| E2 per-payment cap | `e2_cap_boundary.txt` (both) |
| E3 cumulative cap | `e3_cumulative.txt` (both) |
| E4 restart | `e4_restart.txt` (both) |
| E5 concurrency | `e5_concurrency.txt` (both; four runs each) |
| E6 failed payments | `e6_fail502.txt` and `e6_reject402.txt` (both) |
| E7 asset scope | `e7_asset_scope.txt` (both) |
| E8 release | `e8_release.txt` (both) |
| E9 durable store | `e9_durable_restart.txt` (extra run) |
| E10 two processes | `e10_two_processes.txt` (extra run; ten runs) |
| E11 layered controls | `e11_layered.txt` (extra run) |

## On-chain evidence

`results/onchain-transfers.csv` is the token-transfer history of the wallet, exported from BaseScan (33 rows). Every payment is 0.01 USDC to the address of the public demo seller. The first row, at 2026-11-16 23:52:04 UTC, is a faucet claim of 1 USDC.

| Run | Time (UTC) | Transfers | Consistent with |
| --- | --- | --- | --- |
| First run | 2026-11-16 23:52 to 2026-11-17 00:06 | 12 | E1, E2, E3 (2), E4 (2), and six from the concurrency runs; the four payments of E3 and E4 are at 00:00:18, 00:00:19, 00:00:30 and 00:00:31 |
| First archived rerun | 2026-11-17 01:35:13 to 01:35:36 | 8 | one transfer per HTTP 200 response |
| Second archived rerun | 2026-12-06 04:29:18 to 04:29:41 | 12 | one transfer per HTTP 200 response |

Authorizations that the public seller rejected with HTTP 402 did not settle in the archived reruns. The mock sellers never settle.

Source checks of the SDK: `results/source-check.txt`.

## Not archived

The outputs of our first run of E1 to E5, and of an earlier set of ten E10 runs, were only printed in a terminal. The proposal mentions them and says so. The on-chain transfers of the first run are in the CSV.

## Notes

The public demo seller sometimes rejected authorizations with HTTP 402, so counts of HTTP 200 responses vary between runs. The number of authorizations created, which the SDK counts, is stable.

## Early output

`results/first-run/results-fail502.txt` is the saved output of an early run of the failed-payment experiment (E6) against the 502 mock seller. It was moved there from the repository root.
