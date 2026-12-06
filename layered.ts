import { CdpX402Client } from "@coinbase/cdp-sdk/x402";
import { wrapFetchWithPayment } from "@x402/fetch";

const asset = "0x036CbD53842c5426634e7929541eC2318f3dCF7e";
const cfg = process.env.CONFIG ?? "per";
const N = Number(process.env.N ?? "20");
const payTo = (n: number) => "0x" + n.toString(16).padStart(40, "0");
const controls: any = { maxAmountPerPayment: { atomic: 10_000n, asset } };
if (cfg === "cum") {
  controls.maxCumulativeSpend = { atomic: 25_000n, asset };
  controls.maxCumulativeSpendWindow = "24h";
}
if (cfg === "payee") controls.allowedPayees = [payTo(1)];
let created = 0;
const client = new CdpX402Client({ environment: "development", spendControls: controls });
client.onAfterPaymentCreation(async () => { created++; });
const f = wrapFetchWithPayment(globalThis.fetch, client);
for (let i = 0; i < N; i++) {
  try { await f(`http://localhost:4023/p/${i}`); } catch {}
}
console.log(`CONFIG=${cfg}: ${N} requests to ${N} different payees -> authorizations created: ${created} (${created * 10000} atomic units)`);
