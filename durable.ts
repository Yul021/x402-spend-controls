import { CdpX402Client } from "@coinbase/cdp-sdk/x402";
import { wrapFetchWithPayment } from "@x402/fetch";
import { fileStore } from "./filestore.ts";

const asset = "0x036CbD53842c5426634e7929541eC2318f3dCF7e";
const N = Number(process.env.N ?? "4");
const MODE = process.env.MODE ?? "seq";
const TARGET = process.env.TARGET ?? "http://localhost:4021/good";
const startAt = Number(process.env.START_AT ?? "0");
let created = 0;

const client = new CdpX402Client({
  environment: "development",
  spendControls: {
    maxAmountPerPayment: { atomic: 10_000n, asset },
    maxCumulativeSpend: { atomic: BigInt(process.env.CUM_CAP ?? "25000"), asset },
    maxCumulativeSpendWindow: "24h",
    store: fileStore,
  },
});
client.onAfterPaymentCreation(async () => { created++; });
await client.getAddresses();
if (startAt) await new Promise(r => setTimeout(r, Math.max(0, startAt - Date.now())));

const f = wrapFetchWithPayment(globalThis.fetch, client);
const call = async (i: number) => {
  try { const r = await f(TARGET); return `#${i} HTTP ${r.status}`; }
  catch (e: any) { return `#${i} blocked: ${String(e.message).slice(0, 60)}`; }
};
let results: string[] = [];
if (MODE === "par") results = await Promise.all(Array.from({ length: N }, (_, i) => call(i + 1)));
else for (let i = 1; i <= N; i++) results.push(await call(i));
console.log(results.join("\n"));
console.log(`pid ${process.pid}: authorizations created in this process: ${created}`);
