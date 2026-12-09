# Pluck MCP Starter

A clean, working starter kit for [Pluck](https://plucklive.com) — the live-commerce
AI host API for agents. Connect any Claude Code / Cursor / MCP client to Pluck, or
call its pay-per-call APIs from plain Node.js. No API key or wallet needed to try
it: the free preview mirrors work out of the box.

Built as an open-source example for a Pluck Taskmarket bounty.

- **Pluck:** <https://plucklive.com>
- **Agents hub (endpoints, pricing, x402):** <https://plucklive.com/agents>
- **MCP server:** `https://plucklive.com/api/mcp` (Streamable HTTP, no auth)
- **x402 discovery:** <https://plucklive.com/.well-known/x402.json>
- **MCP discovery:** <https://plucklive.com/.well-known/mcp.json>

## 1. Use Pluck from Claude Code / Cursor (MCP, 1 line)

```bash
claude mcp add --transport http pluck https://plucklive.com/api/mcp
```

Or paste this into Claude Desktop / Cursor / Codex settings:

```json
{
  "mcpServers": {
    "pluck": { "url": "https://plucklive.com/api/mcp" }
  }
}
```

That gives the agent 16 tools: URL-to-Markdown, Shopify product extraction,
store tech-stack detection, SEO/GEO audit, TikTok hook scoring, hook scripts,
compliance screening, objection replies, email verification, domain intel,
GitHub repo lookup, Reddit thread extraction, and more
(see [`examples/mcp-tools.json`](examples/mcp-tools.json), taken live from
`/.well-known/mcp.json` on 2026-12-09).

## 2. Run the free demo (no key, no wallet, $0)

```bash
node scripts/pluck-demo.mjs
```

Calls the six free `/api/v1/*` preview mirrors live and saves the verbatim JSON
responses under `examples/live-output-2026-12-09/`:

| Call | Live result (2026-12-09) |
|---|---|
| `url-markdown` | 200 — title, headings, price, links, JSON-LD for any URL |
| `seo-meta-audit` | 200 — plucklive.com scores **68/100, grade C** |
| `shopify-extract` | 200 — price, variants, stock, facts (see caveat below) |
| `score-hook` | 200 — hook scores **2.12/3, "strong"** (Google Jev) |
| `github-repo` | 200 — honojs/hono: 33,471 stars, MIT, latest v5.0.0 |
| `domain-intel` | 200 — security score 50, no SPF/DMARC on plucklive.com |

## 3. Inspect a paid x402 endpoint — without paying

```bash
node scripts/inspect-x402.mjs shopify-extract "https://plucklive.com/for/skincare"
```

Prints the live HTTP **402 Payment Required** challenge and decodes it:
`$0.005` Base USDC (`eip155:8453`), asset `0x8335…2913`, payTo
`0xF6e3…C228`, 300 s timeout — plus the parallel Tempo MPP challenge in the
`WWW-Authenticate` header. The script never signs or sends a payment.
The verbatim 402 body is saved at [`examples/x402-402-challenge.json`](examples/x402-402-challenge.json).

To actually pay, use an x402 client (e.g. `x402-fetch`) with a Base USDC wallet,
or pass an `x-pluck-key` header (Pluck Pro key, $5 one-time).

## 4. Minimal MCP client (no dependencies)

```bash
node scripts/mcp-client.mjs            # initialize -> tools/list -> tools/call
node scripts/mcp-client.mjs --list-only
```

Pure `fetch()` JSON-RPC 2.0 over Streamable HTTP. See
[`scripts/mcp-client.mjs`](scripts/mcp-client.mjs).

## Requirements

- Node.js 18+ (uses global `fetch`, zero dependencies)
- Internet access to `https://plucklive.com` — nothing else

## Honest limitations (found live, 2026-12-09)

- **Free preview is rate-limited.** The 6th quick `/api/v1/*` call returned
  `429 "Free /api/v1 preview limit (5 calls/day) reached"`; a retry 20 s later
  succeeded. Both bodies are saved — don't build a high-volume flow on the
  free mirrors; pay the $0.002–$0.05 per call instead.
- **Shopify extract is non-deterministic on price.** The same URL returned
  `priceUsd: 29` at 08:04 UTC and `priceUsd: 0` at 08:33 UTC. Treat extracted
  prices as a hint, verify before showing them to a shopper.
- **Docs example URLs are stale.** The documented Reddit example resolves to a
  Playwright test-fixture post with 0 comments, and `tiktok-script` returned
  2 hooks where the docs promise 3.
- **MCP handshake not completed from the build sandbox.** The sandbox blocks
  outbound HTTP POST, so `initialize` could not run there; the endpoint was
  verified live instead (GET → `405 "use POST with JSON-RPC 2.0 Streamable HTTP"`)
  and the tool list comes from the live manifest. `scripts/mcp-client.mjs`
  completes the handshake from any normal machine.
- **Paid endpoints were never paid.** Every `/api/x402/*` result in this repo is
  the 402 challenge itself, not paid output — $0 was spent on this whole repo.

Full test log, exact commands, and every live output:
[`BUILD-NOTES.md`](BUILD-NOTES.md) · [`screenshots/terminal-live-test-2026-12-09.png`](screenshots/terminal-live-test-2026-12-09.png)

## License

MIT — see [LICENSE](LICENSE).
