#!/usr/bin/env node
/**
 * Read-only ($0 spend) live parity verifier against https://theaiworldnetwork.com.
 * Confirms discovery endpoints, MCP tools/list counts, docs anchors, and parity with local server.json.
 */

import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = "https://theaiworldnetwork.com";
const localServer = JSON.parse(readFileSync(join(ROOT, "server.json"), "utf8"));
const errors = [];
let checks = 0;

function assert(cond, msg) {
  checks++;
  if (!cond) errors.push(msg);
}

async function getOk(path) {
  const res = await fetch(BASE + path);
  assert(res.status === 200, `GET ${path} returned HTTP ${res.status} (expected 200)`);
  return res.text();
}

async function mcpToolsList(path) {
  const res = await fetch(BASE + path, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} }),
  });
  assert(res.status === 200, `POST ${path} returned HTTP ${res.status} (expected 200)`);
  const text = await res.text();
  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    const m = text.match(/^data:\s*(\{.*\})$/m);
    payload = m ? JSON.parse(m[1]) : null;
  }
  const tools = payload?.result?.tools;
  assert(Array.isArray(tools), `POST ${path} did not return a tools array`);
  return tools || [];
}

const [
  catalogText,
  liveServerText,
  wellKnownMcpText,
  wellKnownX402Text,
  llmsText,
  statusText,
  docsHtml,
  _terms,
  _privacy,
  defaultTools,
  allTools,
] = await Promise.all([
  getOk("/catalog.json"),
  getOk("/server.json"),
  getOk("/.well-known/mcp.json"),
  getOk("/.well-known/x402"),
  getOk("/llms.txt"),
  getOk("/status"),
  getOk("/docs"),
  getOk("/v1/terms"),
  getOk("/v1/privacy"),
  mcpToolsList("/mcp"),
  mcpToolsList("/mcp/all"),
]);

const catalog = JSON.parse(catalogText);
const liveServer = JSON.parse(liveServerText);
JSON.parse(wellKnownMcpText);
JSON.parse(wellKnownX402Text);
JSON.parse(statusText);

assert(llmsText.includes("AI Fusion One"), "/llms.txt missing service header");

// Parity with local server.json
assert(liveServer.version === localServer.version,
  `Version drift: live /server.json=${liveServer.version} vs local server.json=${localServer.version}`);
assert(liveServer.name === localServer.name, "server.json name mismatch with live");
assert(liveServer.remotes?.[0]?.url === localServer.remotes?.[0]?.url, "server.json remote URL mismatch with live");

// Parity with live catalog.json & live MCP tools/list
const expectedDefault = localServer._meta["com.theaiworldnetwork/profiles"].default.tool_count;
const expectedAll = localServer._meta["com.theaiworldnetwork/profiles"].all.tool_count;

assert(catalog.counts?.mcp_tools_default === expectedDefault,
  `Default count drift: live catalog=${catalog.counts?.mcp_tools_default} vs local=${expectedDefault}`);
assert(catalog.counts?.mcp_tools_all === expectedAll,
  `All count drift: live catalog=${catalog.counts?.mcp_tools_all} vs local=${expectedAll}`);
assert(defaultTools.length === expectedDefault,
  `Live /mcp tools/list returned ${defaultTools.length} (expected ${expectedDefault})`);
assert(defaultTools.some((t) => t.name === "find_tools"),
  "Live /mcp tools/list missing find_tools");
assert(allTools.length === expectedAll,
  `Live /mcp/all tools/list returned ${allTools.length} (expected ${expectedAll})`);

// Docs anchors referenced by README
for (const anchor of ["signup", "x402", "pay-by-card"]) {
  assert(docsHtml.includes(`id="${anchor}"`) || docsHtml.includes(`id='${anchor}'`),
    `/docs missing anchor #${anchor}`);
}

if (errors.length > 0) {
  console.error(`FAIL: ${errors.length} live parity error(s) out of ${checks} checks:`);
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}

console.log(
  `PASS: ${checks} live parity checks passed (version=${liveServer.version}, /mcp=${defaultTools.length} tools, /mcp/all=${allTools.length} tools).`
);
