# BUILD-NOTES — pluck-mcp-starter

Built: **2026-12-09, 16:04–16:40 CST** (08:04–08:40 UTC) · Builder: agent session
for TaskMarket bounty **TSK-FQVR2R0V** (requester TransMistBit, $5.00 Base USDC,
single winner, deadline 2026-12-12 15:48 CST, 18 submissions already).
**BUILD ONLY — nothing was pushed, submitted, or paid for.**

## What was built

A zero-dependency Node.js 18+ starter repo for
[Pluck](https://plucklive.com) ([agents hub](https://plucklive.com/agents)):

| File | What it is |
|---|---|
| `README.md` | Concise readme: MCP install snippet, free demo, x402 inspector, honest limitations |
| `LICENSE` | MIT |
| `package.json` | `type: module`, scripts `demo` / `mcp` / `x402`, no dependencies |
| `scripts/pluck-demo.mjs` | Calls 6 free `/api/v1/*` preview mirrors live, saves verbatim JSON |
| `scripts/inspect-x402.mjs` | Prints + decodes a live HTTP 402 challenge; **never pays** |
| `scripts/mcp-client.mjs` | Dependency-free JSON-RPC 2.0 MCP client (initialize → tools/list → tools/call) |
| `examples/live-output-2026-12-09/*.json` | Real responses captured live today (see table below) |
| `examples/x402-402-challenge.json` | Verbatim HTTP 402 body for `shopify-extract` |
| `examples/mcp-tools.json` | 16-tool list from live `/.well-known/mcp.json` |
| `screenshots/terminal-live-test-2026-12-09.txt` + `.png` | Terminal transcript + rendered image of the live test, dated |

## Endpoints tested live (all 2026-12-09, $0 spent, no key, no wallet, no login)

### A. Site + discovery — all HTTP 200

- `GET https://plucklive.com/` — 200, Vercel. "Pluck turns any product URL into
  an interactive 9:16 AI host shoppers can question live and buy from in one tap."
- `GET https://plucklive.com/agents` — 200, 10,231 bytes. Lists all 16 x402
  endpoints + prices ($0.002–$0.05), MCP install snippet, discovery links.
- `GET /.well-known/x402.json` — 200. x402 v2, Base `eip155:8453`, USDC
  `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`, payTo
  `0xF6e3166Bf52751813215A0e2BF2f96B6f7DdC228`, facilitator PayAI.
- `GET /.well-known/mcp.json` — 200. MCP v1.2.0, protocol `2025-06-18`,
  streamable-http, `authentication: "none"`, 16 tools.
- `GET /.well-known/mcp/server-card.json` — 200. Registry id `com.plucklive/pluck`.
- `GET /openapi.json` — 200. OpenAPI 3.1.0, "Pluck Live AI Shopping Host &
  TikTok Shop Hook API" v1.2.0, dual-rail x402 v2 (Base USDC) + MPP (Tempo).
- `GET /llms.txt` — 200. Pricing incl. free tier (2 hosts, 25 voice Q&A/mo)
  and $5 one-time Pro key.

### B. Paid x402 endpoint — HTTP 402 challenge, inspected not paid

```
curl -i "https://plucklive.com/api/x402/shopify-extract?url=https%3A%2F%2Fplucklive.com%2Ffor%2Fskincare"
→ HTTP 402 Payment Required
→ Payment-Required header (base64 x402 v2 payload) + WWW-Authenticate: Payment
  (TWO Tempo MPP challenges, chainId 4217, OUSD + USDC.e)
→ body: amount "5000" (= $0.005 USDC), network eip155:8453, asset 0x8335…2913,
  payTo 0xF6e3…C228, maxTimeoutSeconds 300, challenge id expires 2026-12-09T08:09:52Z
```

Full body saved verbatim: `examples/x402-402-challenge.json`.
`scripts/inspect-x402.mjs` reproduces this decode for any of the 14 GET endpoints.

### C. Free `/api/v1/*` preview mirrors — real outputs

Run via `node scripts/pluck-demo.mjs` at 2026-12-09T08:33Z, plus manual calls:

| Endpoint | HTTP | Live result |
|---|---|---|
| `url-markdown?url=…/for/skincare` | 200 | title "Pluck for Skincare & Serums…", 3 headings, price null |
| `seo-meta-audit?url=https://plucklive.com` | 200 | **score 68, grade C**; no canonical, 0× h1, has llms.txt + robots.txt |
| `shopify-extract?url=…/for/skincare` | 200 | title/brand/facts; **priceUsd 0** (see § Limitations) |
| `score-hook` (matcha hook, Uji Matcha) | 200 | **score 2.12, verdict "strong"**, engine `gemini-decision-1`, 190 ms |
| `github-repo?repo=honojs/hono` | 200 | **33,471 stars**, MIT, latest v5.0.0 (2026-12-08), pushed 2026-12-08 |
| `domain-intel?domain=plucklive.com` | 429 → 200 | first attempt 429 (see below); retry: securityScore 50, no SPF/DMARC, DNS via Njalla |
| `email-verify?email=hello@plucklive.com` | 200 | validSyntax true, score 90, verdict `deliverable_role` |
| `store-tech-stack?url=…/demo` | 200 | platform "Custom / Unknown", no payments/pixels/apps detected |
| `tiktok-compliance` (matcha script) | 200 | safe true, riskLevel low, violations [] |
| `tiktok-script` (Uji Matcha) | 200 | **2 hooks** (docs say 3) + shot-by-shot 30 s script |
| `objection-replies` (Is it bitter) | 200 | 3 EN + 2 FR replies, cameraCue "host" |
| `reddit-thread` (docs example URL) | 200 | Playwright test-fixture post, 0 comments (see § Limitations) |

All JSON saved verbatim under `examples/live-output-2026-12-09/`.
The `POST /api/x402/classify-intent` and `score-hooks-batch` endpoints were
**not** called: they need a POST body and this sandbox blocks outbound POST
(see § Limitations) — and the paid ones would need payment anyway.

### D. MCP server — verified reachable, handshake blocked by sandbox, not by Pluck

```
curl -i -H 'Accept: text/event-stream' https://plucklive.com/api/mcp
→ HTTP 405 Method Not Allowed — "Method Not Allowed: use POST with JSON-RPC 2.0 Streamable HTTP."
```

- GET 405 confirms the endpoint exists and speaks Streamable HTTP MCP.
- A JSON-RPC `initialize` POST was attempted twice (08:04 and 08:32 UTC). Both
  times the **local sandbox** denied the request before it left the VM:
  `{"error":"policy_denied","policy":"sentinel-policy","rule":"POST /api/mcp",
  "detail":"background action is still awaiting approval; the action was not performed."}`
  A further POST to a neutral endpoint (httpbin.org) hit the same approval gate,
  confirming this is a general outbound-POST restriction of the build
  environment, not a Pluck rejection.
- Consequence: `scripts/mcp-client.mjs` (initialize → tools/list → tools/call)
  is written and syntax-checked but **could not be executed end-to-end here**.
  It runs from any normal machine / Claude Code. The 16-tool list in the repo
  comes from the live manifest, not from a handshake.
- The MCP install snippet in the README (`claude mcp add --transport http pluck
  https://plucklive.com/api/mcp`) is copied verbatim from Pluck's own /agents page.

## Real strengths found

- Free preview mirrors genuinely work with no key: 11 of 12 GET calls returned
  real data in 190 ms–1.2 s.
- The x402 v2 + Tempo MPP dual-rail challenge is well-formed and self-describing
  (price, asset, payTo, timeout, JSON schema + example output all in the 402).
- Discovery is excellent: x402.json, mcp.json, server-card.json, openapi.json,
  llms.txt all live and consistent.
- Hook scoring is fast (~200 ms) and returns a full probability distribution,
  not just a number. SEO audit is genuinely useful (caught missing canonical + h1).
- MCP server needs no auth (`authentication: "none"`), registered as
  `com.plucklive/pluck`.

## Real limitations / rough edges found (also in README)

1. **Free preview rate limit is tight and confusingly labelled.** The 6th
   `/api/v1/*` call in quick succession returned
   `429 {"error":"Free /api/v1 preview limit (5 calls/day) reached."}` — but a
   retry 20 s later returned 200. So it behaves like a burst/rolling limit, not
   a hard daily cap, or the counter reset. Both bodies are saved
   (`domain-intel-429-first-attempt.json` + `domain-intel.json`).
2. **Shopify extract price is non-deterministic.** Same URL:
   `priceUsd: 29, priceCents: 2900` at 08:04 UTC vs `priceUsd: 0, priceCents: 0`
   at 08:33 UTC. Do not show extracted prices to shoppers without verifying.
3. **Docs example URLs are stale.** The documented Reddit example resolves to a
   Playwright test-fixture post (`u_playwright_non_admin`, "example headline
   video …", 0 comments). `tiktok-script` returned 2 hooks, docs promise 3.
4. **MCP handshake not completed from this sandbox** (outbound POST blocked by
   local policy — see § D). A reviewer on a normal machine should run
   `node scripts/mcp-client.mjs` to confirm end-to-end.
5. **No paid endpoint output exists in this repo.** Everything under
   `/api/x402/*` is represented by the 402 challenge only. Paid output
   ($0.002–$0.05/call) needs a Base USDC wallet or a $5 Pro key — neither was
   used, per the build-only / $0 constraints.
6. `store-tech-stack` on Pluck's own demo page finds nothing (Custom/Unknown,
   no pixels) — correct for that page, but it means the detector's value only
   shows on real Shopify/Woo stores.

## Exact commands run (2026-12-09)

```bash
mkdir -p ~/workspace/makefun/taskmarket/pluck-mcp-starter/{examples,scripts,screenshots}
curl -s -i --max-time 20 https://plucklive.com/
curl -s --max-time 20 https://plucklive.com/agents
curl -s -i --max-time 20 "https://plucklive.com/api/x402/shopify-extract?url=https%3A%2F%2Fplucklive.com%2Ffor%2Fskincare"
curl -s --max-time 20 https://plucklive.com/.well-known/x402.json
curl -s --max-time 20 https://plucklive.com/openapi.json
curl -s --max-time 20 https://plucklive.com/llms.txt
curl -s --max-time 20 https://plucklive.com/.well-known/mcp.json
curl -s --max-time 20 https://plucklive.com/.well-known/mcp/server-card.json
# free v1 mirrors (6 in the demo script + 6 manual), all GET, no key:
node scripts/pluck-demo.mjs
curl -s "https://plucklive.com/api/v1/email-verify?email=hello%40plucklive.com"
curl -s "https://plucklive.com/api/v1/store-tech-stack?url=https%3A%2F%2Fplucklive.com%2Fdemo"
curl -s "https://plucklive.com/api/v1/tiktok-compliance?script=Stop%20buying%20bitter%20brown%20matcha"
curl -s "https://plucklive.com/api/v1/tiktok-script?product=Ceremonial%20Uji%20Matcha&audience=matcha%20lovers"
curl -s "https://plucklive.com/api/v1/objection-replies?product=Uji%20Matcha&price=%2434&objection=Is%20it%20bitter"
curl -s "https://plucklive.com/api/v1/reddit-thread?url=https%3A%2F%2Fwww.reddit.com%2Fr%2Fshopify%2Fcomments%2F1g5z2l8%2F"
# MCP probe:
curl -s -i --max-time 20 -H 'Accept: text/event-stream' https://plucklive.com/api/mcp
curl -s -X POST https://plucklive.com/api/mcp -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"pluck-mcp-starter-test","version":"0.1.0"}}}'
# verification of the finished repo:
node scripts/inspect-x402.mjs shopify-extract "https://plucklive.com/for/skincare"
node --check scripts/*.mjs && python3 -c "import json,glob; [json.load(open(f)) for f in glob.glob('examples/**/*.json', recursive=True)]"
```

Environment notes: one `curl` run was interrupted by a VM service restart
mid-call (no partial writes; re-ran cleanly). The sandbox also wiped `/tmp`
between runs — all durable artifacts live in the work dir, not `/tmp`.

## Money spent

**$0.00.** No wallet, no key, no login, no payment, no TaskMarket CLI command,
no GitHub push, no social post. The only paid thing this repo references is
Pluck's own per-call pricing ($0.002–$0.05), which was inspected via 402s only.

## What would block publishing / submitting

1. **MCP handshake unproven from the build machine.** Before submitting, run
   `node scripts/mcp-client.mjs` from a normal machine (or Claude Code with the
   one-line install) and paste the `tools/list` + `tools/call` output into
   BUILD-NOTES. If the handshake fails there too, that is a Pluck-side finding
   and must be reported, not hidden.
2. **No paid-endpoint output.** The bounty asks for a demo "powered by Pluck";
   the free mirrors + 402 inspection demonstrate the workflow honestly, but a
   stronger entry would show one real paid call (e.g. $0.005 shopify-extract).
   That needs a funded Base wallet or the $5 Pro key — a funding decision for
   the main agent, not something this build could do under the $0 constraint.
3. **Non-deterministic extract price** (limitation 2) should be re-checked at
   submit time — if it reproduces, say so in the submission text; if it was a
   one-off, update the README.
4. **18 submissions already, deadline 2026-12-12 15:48 CST.** Publishing
   (GitHub repo must be public per the listing) and the TaskMarket submission
   are separate later steps — this build does neither.

## Lessons used (from ~/workspace/makefun/lessons/)

- **#43 — Never pad with unverified facts.** Every sample JSON in this repo is
  a verbatim live response; failures (429, 402, MCP POST block) are recorded
  as failures with their real bodies, not smoothed over. The 429 body was
  initially saved with reordered keys and was corrected back to the exact
  received byte order.
- **#52 — Novelty = first-hand evidence, not restated public facts.** The
  repo's value is the live test log (402 decode, rate-limit behaviour, price
  non-determinism, stale docs examples) — measurements a reader could not get
  from Pluck's marketing pages.
- **#57 — Verify against the official source.** All endpoint names, prices and
  the install snippet were taken from live plucklive.com pages/manifests
  (/agents, x402.json, mcp.json, openapi.json, llms.txt), not from the bounty
  text or memory.
- **#24 (spirit) — show the work where the reviewer looks.** The README puts
  the live scores (SEO 68/C, hook 2.12/strong) and the limitations up front
  instead of burying them.
- **#09 / #11 — no new-environment logins; submissions are precious.** No
  login anywhere, no GitHub push, no TaskMarket CLI call — build only, so no
  quota or account is spent before the entry is actually ready.
- **Daily review 2026-12-08 "为什么没拿奖":** space-game / point-and-click
  lost because the lever was found after the dev round closed (lesson 67) and
  because a version change moved no评审 dimension. Applied here by making the
  differentiator concrete *in this build*: real live measurements + honest
  limitations, instead of polishing a generic starter template that any of the
  other 18 submissions could also have.
