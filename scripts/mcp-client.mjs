// mcp-client.mjs — minimal MCP client for Pluck's Streamable HTTP server.
// No dependencies, Node 18+ (global fetch). Talks JSON-RPC 2.0 to
// https://plucklive.com/api/mcp : initialize -> notifications/initialized
// -> tools/list -> tools/call extract_url_markdown.
//
// Usage:
//   node scripts/mcp-client.mjs [url]
//   node scripts/mcp-client.mjs --list-only        # stop after tools/list
//
// NOTE (2026-12-09, honest limitation): the sandbox this repo was built in
// blocks outbound HTTP POST, so the initialize handshake could NOT be run
// from that environment — the MCP endpoint itself was verified live instead
// (GET returns 405 "use POST with JSON-RPC 2.0 Streamable HTTP", and
// /.well-known/mcp.json lists the tools). Run this script from any normal
// machine / Claude Code and it will complete the handshake. See BUILD-NOTES.md.

const MCP_URL = process.argv.find((a) => a.startsWith("http")) ?? "https://plucklive.com/api/mcp";
const listOnly = process.argv.includes("--list-only");

let id = 0;
async function rpc(method, params, sessionId) {
  const res = await fetch(MCP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      ...(sessionId ? { "Mcp-Session-Id": sessionId } : {}),
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }),
  });
  const sid = res.headers.get("mcp-session-id") ?? sessionId;
  const text = await res.text();
  // Streamable HTTP may answer as SSE (data: {...}) or plain JSON.
  const jsonLine = text.split("\n").find((l) => l.startsWith("data: "))?.slice(6) ?? text;
  return { status: res.status, sessionId: sid, body: JSON.parse(jsonLine) };
}

console.log(`MCP client -> ${MCP_URL}\n`);

const init = await rpc("initialize", {
  protocolVersion: "2025-03-26",
  capabilities: {},
  clientInfo: { name: "pluck-mcp-starter", version: "0.1.0" },
});
console.log(`initialize: HTTP ${init.status}`);
console.log(JSON.stringify(init.body, null, 2));
if (init.body.error) process.exit(1);

await fetch(MCP_URL, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    "Mcp-Session-Id": init.sessionId,
  },
  body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
});

const tools = await rpc("tools/list", {}, init.sessionId);
console.log(`\ntools/list: HTTP ${tools.status}`);
for (const t of tools.body.result?.tools ?? []) {
  console.log(`  - ${t.name}: ${t.description}`);
}

if (listOnly) process.exit(0);

const call = await rpc(
  "tools/call",
  {
    name: "extract_url_markdown",
    arguments: { url: "https://plucklive.com/for/skincare" },
  },
  init.sessionId,
);
console.log(`\ntools/call extract_url_markdown: HTTP ${call.status}`);
console.log(JSON.stringify(call.body, null, 2));
