# Contributing

Thanks for helping improve the AI Fusion One MCP repository. The MCP server is hosted at `https://theaiworldnetwork.com/mcp`, so there is nothing to build or deploy locally to use it.

## Report an issue

- Open a [GitHub issue](https://github.com/aifusionone/aifusionone-mcp/issues/new) and include:
  - the MCP endpoint or REST route you used (for example `https://theaiworldnetwork.com/mcp`)
  - the tool name and the request you sent (remove any API keys, receipt tokens, or payment signatures)
  - what you expected and what happened, plus the client you used (Claude Code, Claude Desktop, Cursor, VS Code, Gemini CLI, etc.)
- Or email **ops@allaiforms.com**.
- Please never post API keys, payment signatures, or personal data in an issue.

## Request a tool

Open an issue titled `Tool request: <short name>` and describe the input, the output you need, the data source you have in mind, and a sample use case. Or send the same details to **ops@allaiforms.com**.

## Propose a change

Requires Node.js 20+ (zero external npm dependencies).

1. Fork the repository and create a feature branch from `main`.
2. Make a focused change to docs, manifests, examples, or validation scripts.
3. Run the offline validation and test suite:
   ```bash
   npm run check
   ```
4. If you updated tool counts, versions, or endpoint URLs, verify parity against the live service (read-only, $0 spend):
   ```bash
   npm run verify:live
   ```
5. Open a pull request describing what changed and why.

Small fixes (typos, broken links, updated examples, schema parity fixes) are welcome.

## Contact

**ops@allaiforms.com**
