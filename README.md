# AI Fusion One — Remote MCP Server & Pay-Per-Call Data API

Remote MCP server (Streamable HTTP) and REST API providing sourced data checks for AI agents: SEC EDGAR company filings, email address validation, website DNS/TLS/security-header checks, currency conversion (ECB rates), time zones, unit conversion, product and vehicle recalls, US government datasets, and more.

Every paid answer carries `verification_status`, `sources[]` (with `retrieved_at` and `license`), `limitations[]`, and a disclaimer. Pay per call with **x402** (USDC on Base mainnet, no account) or with **prepaid card credits** (no subscriptions).

> **All AI LLC MCP Ecosystem**
> - **AI Fusion One:** [MCP endpoint](https://theaiworldnetwork.com/mcp) · [docs](https://theaiworldnetwork.com/docs) · [repo](https://github.com/aifusionone/aifusionone-mcp)
> - **All AI Data API:** [MCP endpoint](https://allai-api.allaihq.workers.dev/mcp) · [docs](https://allai-api.allaihq.workers.dev/) · [repo](https://github.com/aifusionone/allai-mcp)
> - **ALL AI FORMS Catalog:** [MCP endpoint](https://allaiforms.com/mcp) · [site](https://allaiforms.com)

## Endpoints & Discovery

Current live release: **`0.12.83`** (`366` paid tools / `376` MCP tools including `10` free helpers; `369` catalog services including `3` planned stubs).

| Resource | URL | Notes |
|---|---|---|
| **MCP (curated core profile)** | `https://theaiworldnetwork.com/mcp` | Streamable HTTP, `31` tools including free `find_tools`; every tool is callable by name |
| **MCP (full catalog)** | `https://theaiworldnetwork.com/mcp/all` | Streamable HTTP, all `376` MCP tools (`366` paid + `10` free helpers) |
| **MCP Registry manifest** | [`server.json`](./server.json) / https://theaiworldnetwork.com/server.json | Official MCP Registry schema `2025-12-11` |
| **Well-known MCP metadata** | https://theaiworldnetwork.com/.well-known/mcp.json | Full tool manifest |
| **Well-known x402 discovery** | https://theaiworldnetwork.com/.well-known/x402 | x402 v1 & v2 resource index |
| **Capability catalog (JSON)** | https://theaiworldnetwork.com/catalog.json | Live counts, prices, auth, and limits |
| **OpenAPI 3.1** | https://theaiworldnetwork.com/openapi.json | REST API specification |
| **LLM guides** | https://theaiworldnetwork.com/llms.txt · https://theaiworldnetwork.com/llms-full.txt | Concise & full service guides |
| **Interactive docs & sandbox** | https://theaiworldnetwork.com/docs · https://theaiworldnetwork.com/docs/try | Docs, signup, and browser tester |
| **Live status & health** | https://theaiworldnetwork.com/status | Live endpoint checks |
| **Contact** | ops@allaiforms.com | Support and tool requests |

> The legacy host `aifusionone.allaihq.workers.dev` still responds, but `https://theaiworldnetwork.com` is the canonical production host.

## MCP Client Setup

Quick config (Cursor and generic Streamable HTTP clients):

```json
{ "mcpServers": { "aifusionone": { "url": "https://theaiworldnetwork.com/mcp" } } }
```

Use `https://theaiworldnetwork.com/mcp/all` instead if your client should list every tool up front.

Ready-to-use configs (no-key and prepaid-key variants) and runnable scripts live in [`examples/`](./examples/README.md):
- **Cursor:** [`examples/cursor-mcp.json`](./examples/cursor-mcp.json) · [with key](./examples/cursor-mcp-with-key.json)
- **Claude Code:** [`examples/claude-code.mcp.json`](./examples/claude-code.mcp.json) · [with key](./examples/claude-code-with-key.mcp.json)
- **Claude Desktop:** [`examples/claude-desktop-config.json`](./examples/claude-desktop-config.json) · [with key](./examples/claude-desktop-config-with-key.json)
- **VS Code:** [`examples/vscode-mcp.json`](./examples/vscode-mcp.json) · [with key](./examples/vscode-mcp-with-key.json)
- **GitHub Copilot:** [`examples/copilot-mcp.json`](./examples/copilot-mcp.json)
- **Gemini CLI:** [`gemini-extension.json`](./gemini-extension.json)

## Pricing

**From $0.005 per call (up to $0.25); most data lookups are $0.05.** No subscriptions.

| Example Tool | Price (USD) | Description |
|---|---:|---|
| `time_lookup` | $0.005 | Time zone, UTC offset, and US federal holiday lookup |
| `unit_convert` | $0.005 | Unit conversion (length, mass, volume, temperature, etc.) |
| `company_filings` | $0.05 | US company filings and financials (SEC EDGAR) |
| `email_validate` | $0.05 | Email address validation (syntax + DNS MX) |
| `web_check` | $0.05 | Website DNS, TLS, redirect, and security-header check |
| `currency_convert` | $0.05 | Currency conversion (ECB daily reference rates) |

Live prices and per-tool endpoints: https://theaiworldnetwork.com/catalog.json · https://theaiworldnetwork.com/v1/pricing

## Try It Free

- **Free trial (no key):** 3 real calls per client per UTC day — add `"trial": true` to the JSON request body.
- **Free MCP helper tools:** 10 helpers (including `find_tools`, `get_pricing`, `get_receipt`) require no payment or key.
- **Free sandbox key (sample data only, $0):** https://theaiworldnetwork.com/docs#signup

```bash
curl -s -X POST https://theaiworldnetwork.com/v1/data/currency_convert \
  -H 'content-type: application/json' \
  -d '{"amount":100,"from":"USD","to":"EUR","trial":true}'
```

Or run the zero-dependency Node.js 20+ examples in [`examples/`](./examples/README.md):

```bash
node examples/mcp-client.mjs "sec filings"
node examples/rest-trial.mjs
node examples/x402-inspect.mjs
```

## Paying

- **x402 (USDC on Base mainnet `eip155:8453`, no account):** Call a paid route without payment to receive HTTP `402` with x402 v2 `PAYMENT-REQUIRED` requirements, sign, and retry with `PAYMENT-SIGNATURE`. x402 v1 `X-PAYMENT` is also accepted. Over MCP, pass the v1 payload in the tool's `x402_payment` argument. Details: https://theaiworldnetwork.com/docs#x402
- **Prepaid card credits (Stripe, one-time):** Get a key at https://theaiworldnetwork.com/docs#signup, then purchase a **$10, $25, or $100** credit pack at https://theaiworldnetwork.com/docs#pay-by-card (packs API: https://theaiworldnetwork.com/v1/billing/packs). Pass `Authorization: Bearer afo_...` on requests.

## Rate Limits

Per live `catalog.json`:
- **30 requests/minute** per IP
- **120 requests/minute** per network
- **20 requests/minute** per payer

## Local Validation & Live Parity Checks

This repository requires **Node.js 20+** and has **zero external npm dependencies**:

```bash
npm run check        # Offline manifest, config, link, secret-guard, and unit-test checks
npm run verify:live  # Read-only ($0 spend) live parity check against theaiworldnetwork.com
```

See [`CONSOLIDATION.md`](./CONSOLIDATION.md) for cross-repository alignment notes across the `aifusionone` GitHub repositories, [`CONTRIBUTING.md`](./CONTRIBUTING.md) for contribution guidelines, and [`SECURITY.md`](./SECURITY.md) for credential and disclosure guidance.

---

Terms: https://theaiworldnetwork.com/v1/terms · Privacy: https://theaiworldnetwork.com/v1/privacy · License: [MIT](./LICENSE). Outputs are source-reported information, not legal or financial advice.
