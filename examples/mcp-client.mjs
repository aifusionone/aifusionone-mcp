#!/usr/bin/env node
/**
 * Minimal zero-dependency Streamable HTTP MCP client for AI Fusion One.
 * Demonstrates tools/list and the free find_tools search helper ($0 spend).
 *
 * Usage:
 *   node examples/mcp-client.mjs [query]
 */

const MCP_URL = process.env.AIFUSIONONE_MCP_URL || "https://theaiworldnetwork.com/mcp";
const query = process.argv[2] || "sec filings";

async function mcpCall(method, params = {}, id = 1) {
  const headers = {
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
  };
  if (process.env.AIFUSIONONE_API_KEY) {
    headers.authorization = `Bearer ${process.env.AIFUSIONONE_API_KEY}`;
  }

  const res = await fetch(MCP_URL, {
    method: "POST",
    headers,
    body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
  });

  if (!res.ok) {
    throw new Error(`MCP HTTP ${res.status}: ${await res.text()}`);
  }

  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/^data:\s*(\{.*\})$/m);
    if (!match) {
      throw new Error(`Unexpected MCP response format: ${text.slice(0, 200)}`);
    }
    return JSON.parse(match[1]);
  }
}

const listResp = await mcpCall("tools/list", {}, 1);
const tools = listResp?.result?.tools ?? [];
console.log(`Endpoint: ${MCP_URL}`);
console.log(`Listed tools: ${tools.length}`);

const searchResp = await mcpCall("tools/call", {
  name: "find_tools",
  arguments: { q: query, limit: 5 },
}, 2);

const content = searchResp?.result?.content?.[0]?.text ?? JSON.stringify(searchResp, null, 2);
console.log(`\nfind_tools("${query}"):`);
console.log(content);
