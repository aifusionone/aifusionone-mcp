# Security Policy

## Scope

This repository contains the official MCP Registry manifest (`server.json`), client configuration examples, runnable client scripts, and validation tooling for **AI Fusion One** (`https://theaiworldnetwork.com`), operated by All AI LLC.

## Handling Credentials & Payment Payloads

- **Never commit** API keys (`afo_...`), wallet private keys, x402 `PAYMENT-SIGNATURE` / `X-PAYMENT` headers, or receipt tokens into issues, pull requests, or client config files.
- Always supply prepaid card credit keys via environment variables (for example `AIFUSIONONE_API_KEY`) rather than hardcoding them in version-controlled configs.
- Only send payment payloads to the verified production host `https://theaiworldnetwork.com`.

## Reporting a Vulnerability

If you discover a security issue in this repository or in the hosted AI Fusion One API / MCP server:

1. **Do not** open a public GitHub issue with exploit details or credentials.
2. Email **ops@allaiforms.com** with:
   - Affected endpoint, tool name, or file path
   - Reproduction steps (with any keys or payment payloads redacted)
   - Impact assessment
3. We will acknowledge receipt and coordinate remediation as quickly as possible.
