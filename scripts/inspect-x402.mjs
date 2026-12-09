// inspect-x402.mjs — inspect a Pluck x402 v2 payment challenge WITHOUT paying.
// Calls a paid /api/x402/* endpoint with no X-PAYMENT header and no wallet,
// prints the HTTP 402 response, and decodes the base64 Payment-Required header
// so you can see the exact price, asset, network and payTo address.
//
// Usage:
//   node scripts/inspect-x402.mjs shopify-extract "https://plucklive.com/for/skincare"
//   node scripts/inspect-x402.mjs score-hook --hook "Stop buying bitter brown matcha" --product "Uji Matcha"
//
// This script NEVER signs or sends a payment. Paying requires a Base USDC
// wallet + an x402 client (e.g. x402-fetch) — deliberately out of scope here.

const ENDPOINTS = {
  "url-markdown": (q) => `url=${encodeURIComponent(q)}`,
  "email-verify": (q) => `email=${encodeURIComponent(q)}`,
  "domain-intel": (q) => `domain=${encodeURIComponent(q)}`,
  "github-repo": (q) => `repo=${encodeURIComponent(q)}`,
  "reddit-thread": (q) => `url=${encodeURIComponent(q)}`,
  "store-tech-stack": (q) => `url=${encodeURIComponent(q)}`,
  "seo-meta-audit": (q) => `url=${encodeURIComponent(q)}`,
  "shopify-extract": (q) => `url=${encodeURIComponent(q)}`,
  "tiktok-compliance": (q) => `script=${encodeURIComponent(q)}`,
  "score-hook": (q) => `hook=${encodeURIComponent(q)}`,
  "tiktok-script": (q) => `product=${encodeURIComponent(q)}`,
  "objection-replies": (q) => `product=${encodeURIComponent(q)}`,
  "competitor-audit": (q) => `url=${encodeURIComponent(q)}`,
  "product-pack": (q) => `url=${encodeURIComponent(q)}`,
};

const [endpoint, ...rest] = process.argv.slice(2);
if (!endpoint || !ENDPOINTS[endpoint]) {
  console.error(`Usage: node scripts/inspect-x402.mjs <endpoint> <value>\nEndpoints: ${Object.keys(ENDPOINTS).join(", ")}`);
  process.exit(1);
}

// score-hook / tiktok-script / objection-replies take extra named params.
let query = ENDPOINTS[endpoint](rest[0] ?? "");
for (let i = 1; i < rest.length; i += 2) {
  const key = rest[i].replace(/^--/, "");
  query += `&${key}=${encodeURIComponent(rest[i + 1] ?? "")}`;
}

const url = `https://plucklive.com/api/x402/${endpoint}?${query}`;
console.log(`GET ${url}\n`);

const res = await fetch(url);
console.log(`HTTP ${res.status} ${res.statusText}`);
console.log("WWW-Authenticate:", res.headers.get("www-authenticate")?.slice(0, 200) + "…");

const body = await res.json().catch(() => null);
if (body) {
  console.log("\n--- 402 body (verbatim) ---");
  console.log(JSON.stringify(body, null, 2));
  const accepts = body.accepts?.[0];
  if (accepts) {
    const usd = Number(accepts.amount) / 1e6;
    console.log("\n--- decoded challenge ---");
    console.log(`price:    $${usd} ${accepts.extra?.name ?? ""} (${accepts.amount} atomic units)`);
    console.log(`network:  ${accepts.network}  (Base mainnet)`);
    console.log(`asset:    ${accepts.asset}  (USDC)`);
    console.log(`payTo:    ${accepts.payTo}`);
    console.log(`timeout:  ${accepts.maxTimeoutSeconds}s`);
  }
}
console.log("\nNo payment was made. To actually call this endpoint, pay the above");
console.log("amount in Base USDC via an x402 client, or pass an x-pluck-key header");
console.log("(Pluck Pro key, $5 one-time at https://plucklive.com/agents).");
