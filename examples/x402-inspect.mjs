#!/usr/bin/env node
/**
 * Inspect x402 v2 payment requirements without paying ($0 spend).
 * Calls a paid route with no credentials and decodes the 402 challenge.
 *
 * Usage:
 *   node examples/x402-inspect.mjs
 */

const URL = "https://theaiworldnetwork.com/v1/data/currency_convert";

const res = await fetch(URL, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ amount: 100, from: "USD", to: "EUR" }),
});

console.log(`HTTP ${res.status}`);
const header = res.headers.get("payment-required");
if (header) {
  console.log("PAYMENT-REQUIRED header present (length:", header.length, ")");
  try {
    const decoded = JSON.parse(Buffer.from(header, "base64").toString("utf8"));
    console.log("Decoded PAYMENT-REQUIRED:", JSON.stringify(decoded, null, 2));
  } catch {
    console.log("PAYMENT-REQUIRED raw:", header.slice(0, 300));
  }
}

const body = await res.text();
try {
  console.log("402 body:", JSON.stringify(JSON.parse(body), null, 2));
} catch {
  console.log("402 body:", body.slice(0, 500));
}
