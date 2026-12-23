# Client Configs & Runnable Examples

All examples target the production AI Fusion One server at `https://theaiworldnetwork.com`.
Swap `/mcp` (curated 31-tool core profile including `find_tools`) for `/mcp/all` (all 376 MCP tools) if your client should enumerate every tool up front.

## MCP Client Configurations

| Client | No-key (free helpers, trial, x402) | With prepaid credit / sandbox key |
|---|---|---|
| Cursor (`.cursor/mcp.json`) | [`cursor-mcp.json`](./cursor-mcp.json) | [`cursor-mcp-with-key.json`](./cursor-mcp-with-key.json) |
| Claude Code (`.mcp.json`) | [`claude-code.mcp.json`](./claude-code.mcp.json) | [`claude-code-with-key.mcp.json`](./claude-code-with-key.mcp.json) |
| Claude Desktop (`claude_desktop_config.json`) | [`claude-desktop-config.json`](./claude-desktop-config.json) | [`claude-desktop-config-with-key.json`](./claude-desktop-config-with-key.json) |
| VS Code (`.vscode/mcp.json`) | [`vscode-mcp.json`](./vscode-mcp.json) | [`vscode-mcp-with-key.json`](./vscode-mcp-with-key.json) |
| GitHub Copilot | [`copilot-mcp.json`](./copilot-mcp.json) | — |
| Gemini CLI | [`../gemini-extension.json`](../gemini-extension.json) | — |

> Never commit real API keys (`afo_...`) or payment headers. Replace `YOUR_AIFUSIONONE_API_KEY` locally or use environment variables (`AIFUSIONONE_API_KEY`).

## Runnable Node.js Examples (Node 20+, zero dependencies, $0 spend)

- [`mcp-client.mjs`](./mcp-client.mjs) — Connects to `https://theaiworldnetwork.com/mcp` over Streamable HTTP JSON-RPC, lists the curated tool profile, and calls the free `find_tools` helper:
  ```bash
  node examples/mcp-client.mjs "sec filings"
  ```
- [`rest-trial.mjs`](./rest-trial.mjs) — Runs a free-trial REST call (`"trial": true`, 3 real calls/client/UTC day) to `/v1/data/currency_convert` and prints the sourced response envelope:
  ```bash
  node examples/rest-trial.mjs
  ```
- [`x402-inspect.mjs`](./x402-inspect.mjs) — Calls a paid route without payment to inspect the HTTP `402` x402 v2 `PAYMENT-REQUIRED` header and accepted payment requirements (spends $0):
  ```bash
  node examples/x402-inspect.mjs
  ```
