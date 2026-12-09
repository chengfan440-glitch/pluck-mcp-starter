// pluck-demo.mjs — live demo of Pluck's FREE /api/v1/* preview mirrors.
// No API key, no wallet, no payment. Node 18+ (global fetch). Zero dependencies.
//
// Usage:
//   node scripts/pluck-demo.mjs            # run all free preview endpoints
//   node scripts/pluck-demo.mjs --out examples/live-output-2026-12-09
//
// Every call below hits https://plucklive.com live. The JSON files it writes
// are the real responses, saved verbatim — nothing in this repo is hand-written
// sample data (see BUILD-NOTES.md).

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const BASE = "https://plucklive.com/api/v1";

// Same inputs Pluck itself documents at https://plucklive.com/agents, so
// anyone can re-run these exact calls and compare byte-for-byte.
const CALLS = [
  {
    name: "url-markdown",
    url: `${BASE}/url-markdown?url=${encodeURIComponent("https://plucklive.com/for/skincare")}`,
    what: "URL -> clean Markdown, title, headings, price, links, JSON-LD",
  },
  {
    name: "seo-meta-audit",
    url: `${BASE}/seo-meta-audit?url=${encodeURIComponent("https://plucklive.com")}`,
    what: "Technical SEO + AI/GEO readiness score (0-100)",
  },
  {
    name: "shopify-extract",
    url: `${BASE}/shopify-extract?url=${encodeURIComponent("https://plucklive.com/for/skincare")}`,
    what: "Shopify/store extractor: price, currency, variants, stock, images, facts",
  },
  {
    name: "score-hook",
    url:
      `${BASE}/score-hook?hook=${encodeURIComponent("Stop buying bitter brown matcha look at this emerald foam")}` +
      `&product=${encodeURIComponent("Uji Matcha")}`,
    what: "0-3 TikTok 3-second hook retention score (Google Jev)",
  },
  {
    name: "github-repo",
    url: `${BASE}/github-repo?repo=${encodeURIComponent("honojs/hono")}`,
    what: "Public GitHub repo: stars, forks, license, topics, latest release",
  },
  {
    name: "domain-intel",
    url: `${BASE}/domain-intel?domain=plucklive.com`,
    what: "DNS A/MX/NS, SPF/DMARC, HTTPS security headers",
  },
];

const outDir = process.argv.includes("--out")
  ? process.argv[process.argv.indexOf("--out") + 1]
  : "examples/live-output-2026-12-09";

await mkdir(outDir, { recursive: true });

console.log(`Pluck free-preview demo — ${new Date().toISOString()} (live calls)\n`);

for (const call of CALLS) {
  const started = Date.now();
  let res;
  try {
    res = await fetch(call.url, { headers: { Accept: "application/json" } });
  } catch (err) {
    console.log(`[FAIL] ${call.name}: network error — ${err.message}`);
    continue;
  }
  const text = await res.text();
  const ms = Date.now() - started;
  const file = join(outDir, `${call.name}.json`);
  await writeFile(file, text.endsWith("\n") ? text : text + "\n");
  let oneLine = "";
  try {
    const j = JSON.parse(text);
    if (call.name === "seo-meta-audit") oneLine = ` score=${j.seoGeoScore} grade=${j.grade}`;
    if (call.name === "score-hook") oneLine = ` score=${j.score} verdict=${j.verdict} engine=${j.engine}`;
    if (call.name === "github-repo") oneLine = ` stars=${j.stars} license=${j.license} latest=${j.latestRelease?.tag}`;
    if (call.name === "shopify-extract") oneLine = ` priceUsd=${j.priceUsd} ${j.currency} variants=${j.variants?.length}`;
    if (call.name === "domain-intel") oneLine = ` securityScore=${j.securityScore} https=${j.httpsReachable}`;
    if (call.name === "url-markdown") oneLine = ` title=${JSON.stringify(j.title)}`;
  } catch { /* keep raw text */ }
  console.log(`[${res.status}] ${call.name} (${ms}ms) -> ${file}${oneLine}`);
  console.log(`        ${call.what}`);
}

console.log(`\nDone. Full verbatim JSON saved in ${outDir}/`);
console.log("Paid /api/x402/* endpoints are NOT called here — see scripts/inspect-x402.mjs");
console.log("for a no-payment inspection of the HTTP 402 challenge those endpoints return.");
