import http from "node:http";
const asset = "0x036CbD53842c5426634e7929541eC2318f3dCF7e";
const payTo = (n: number) => "0x" + n.toString(16).padStart(40, "0");
http.createServer((rq, rs) => {
  const m = /^\/p\/(\d+)/.exec(rq.url ?? "");
  const n = m ? Number(m[1]) : 0;
  if (!rq.headers["payment-signature"]) {
    const req402 = {
      x402Version: 2, error: "Payment required",
      resource: { url: `http://localhost:4023/p/${n}`, description: "mock", mimeType: "" },
      accepts: [{ scheme: "exact", network: "eip155:84532", amount: "10000", asset,
        payTo: payTo(n + 1), maxTimeoutSeconds: 300, extra: { name: "USDC", version: "2" } }],
    };
    rs.writeHead(402, { "payment-required": Buffer.from(JSON.stringify(req402)).toString("base64"), "content-type": "application/json" });
    return rs.end("{}");
  }
  rs.writeHead(200, { "content-type": "application/json" });
  rs.end('{"ok":true}');
}).listen(4023, () => console.log("mock seller 3 on :4023 (a different payee for every path)"));
