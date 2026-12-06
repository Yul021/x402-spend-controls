import fs from "node:fs";

const FILE = process.env.STORE_FILE ?? "spend-ledger.jsonl";
const delay = Number(process.env.LATENCY_MS ?? "0");
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
const parse = (line: string) => {
  const e = JSON.parse(line);
  return { ...e, atomicAmount: BigInt(e.atomicAmount) };
};
const read = () =>
  fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).map(parse) : [];

export const fileStore = {
  async size() { return read().length; },
  async load() {
    const entries = read();
    if (delay) await sleep(delay);
    return entries;
  },
  async append(entry: any) {
    fs.appendFileSync(FILE, JSON.stringify({ ...entry, atomicAmount: entry.atomicAmount.toString() }) + "\n");
  },
};
