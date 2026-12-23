# AI Fusion One: pay-per-call data checks for AI agents (MCP + REST, x402 USDC or card)

Remote MCP server and REST API with sourced answers for agents: SEC EDGAR company filings, email address validation, website DNS/TLS/security-header checks, currency conversion (ECB rates), time zones, unit conversion, recalls, public US government data and more. Each answer carries sources, retrieved_at, confidence and limitations. Pay per call with x402 (USDC on Base, no account) or with prepaid card credits.

> **All AI LLC MCP Ecosystem**
> - **All AI Data API:** [MCP endpoint](https://allai-api.allaihq.workers.dev/mcp) · [docs](https://allai-api.allaihq.workers.dev/)
> - **AI Fusion One:** [MCP endpoint](https://theaiworldnetwork.com/mcp) · [docs](https://theaiworldnetwork.com/docs) · [repo](https://github.com/aifusionone/aifusionone-mcp)
> - **ALL AI FORMS Catalog:** [MCP endpoint](https://allaiforms.com/mcp) · [site](https://allaiforms.com)

- **MCP endpoint (streamable HTTP):** `https://theaiworldnetwork.com/mcp` lists a curated set of 31 tools including a free `find_tools` search. The full set of 376 tools is at `https://theaiworldnetwork.com/mcp/all`. Every tool can be called by name on either URL.
- **API base:** `https://theaiworldnetwork.com`
- **OpenAPI 3.1:** https://theaiworldnetwork.com/openapi.json
- **Catalog with prices, auth and limits (JSON):** https://theaiworldnetwork.com/catalog.json
- **LLM guide:** https://theaiworldnetwork.com/llms.txt
- **Status (live endpoint checks):** https://theaiworldnetwork.com/status
- **Contact:** ops@allaiforms.com
- The old host `aifusionone.allaihq.workers.dev` still works but `theaiworldnetwork.com` is the current one.

## MCP client config

```json
{ "mcpServers": { "aifusionone": { "url": "https://theaiworldnetwork.com/mcp" } } }
```

Use `https://theaiworldnetwork.com/mcp/all` instead if your client should list every tool.

## Price

**From $0.005 per call; most data lookups are $0.05.** Examples: `time_lookup` and `unit_convert` $0.005; `company_filings`, `email_validate`, `web_check`, `currency_convert` $0.05. Live counts and prices: https://theaiworldnetwork.com/catalog.json. No subscriptions.

## Try it free

- 3 real free calls per client per UTC day, no key: add `"trial": true` to the request body.
- Free sandbox key (sample data only): https://theaiworldnetwork.com/docs#signup

```bash
curl -s -X POST https://theaiworldnetwork.com/v1/data/currency_convert \
  -H 'content-type: application/json' \
  -d '{"amount":100,"from":"USD","to":"EUR","trial":true}'
```

## Paying

- **x402 (no account):** call a paid route without payment to get HTTP 402 with the requirements (x402 v2 `PAYMENT-REQUIRED`), sign, and retry with `PAYMENT-SIGNATURE`. x402 v1 `X-PAYMENT` is still accepted. Over MCP, pass the payment in the tool's `x402_payment` argument (v1 payload). Details: https://theaiworldnetwork.com/docs#x402
- **Card:** get a sandbox key, then buy a $10, $25 or $100 credit pack at https://theaiworldnetwork.com/docs#pay-by-card. Card credits run real lookups.

Terms: https://theaiworldnetwork.com/v1/terms · Privacy: https://theaiworldnetwork.com/v1/privacy. Outputs are source-reported information, not advice.
