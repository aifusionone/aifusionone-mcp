# Cross-Repo Consolidation Opportunities

Audit date: 2026-12-23 (`audit-upgrade-1223`)

This document records concrete, verified consolidation opportunities across the three `aifusionone` repositories (`aifusionone/aifusionone-mcp`, `aifusionone/allai-mcp`, and `aifusionone/aifusionone`). No changes are made to other repositories in this PR.

## 1. Eliminate stale duplicate `server.json` in `aifusionone/aifusionone`

- **Finding:** `aifusionone/aifusionone-prod/server.json` is out of date (`version: "0.12.14"`, description references `"42 x402 routes"`), while live `https://theaiworldnetwork.com/server.json` serves `version: "0.12.83"` and points `repository.url` to `https://github.com/aifusionone/aifusionone-mcp`.
- **Consolidation path:** Treat `aifusionone/aifusionone-mcp/server.json` as the single source of truth for the MCP Registry manifest (or generate both the Worker's `/server.json` and this repo's `server.json` from the same release metadata) and retire or sync the stale `aifusionone-prod/server.json`.

## 2. Standardize client config templates across `aifusionone-mcp` and `allai-mcp`

- **Finding:** Both `aifusionone-mcp` and `allai-mcp` publish identical client configuration shapes for Cursor, Claude Code, Claude Desktop (`mcp-remote`), VS Code, GitHub Copilot, and Gemini CLI (`gemini-extension.json`), differing only in server key (`aifusionone` vs `allai-api`) and URL.
- **Consolidation path:** Keep the filename conventions aligned across both repos (as established in `examples/` and `gemini-extension.json`), and optionally extract a shared All AI LLC manifest/config generator or reusable GitHub Actions workflow so both MCP listing repos stay structurally identical.

## 3. Unify live-parity & drift CI checks across All AI LLC MCP endpoints

- **Finding:** `allai-mcp` uses a single-line `tool-count.mjs` helper, while `aifusionone-mcp` now includes `scripts/validate.mjs` and `scripts/verify-live.mjs` (zero-dependency Node.js 20+ scripts verifying JSON manifests, `README.md` parity, and live MCP `tools/list` counts).
- **Consolidation path:** Parameterize `scripts/verify-live.mjs` into a shared reusable workflow or small shared script that validates all three All AI LLC MCP endpoints (`theaiworldnetwork.com/mcp`, `allai-api.allaihq.workers.dev/mcp`, and `allaiforms.com/mcp`) on a daily schedule, flagging version or tool-count drift before registry listings go stale.

## 4. Document clear product boundary between `aifusionone-mcp` and `allai-mcp`

- **AI Fusion One (`theaiworldnetwork.com/mcp`):** Pay-per-call sourced data & verification checks (366 paid tools / 376 MCP tools, x402 USDC on Base or prepaid card credits, 3 free trial calls/day).
- **All AI Data API (`allai-api.allaihq.workers.dev/mcp`):** Utility, document/PDF, calculator, converter, and government-data MCP suite (prepaid credits + x402).
- **Cross-linking:** Both repos now cross-link each other and `allaiforms.com/mcp` in the **All AI LLC MCP Ecosystem** banner so developers and MCP directories navigate cleanly between them.
