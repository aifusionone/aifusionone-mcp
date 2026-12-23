#!/usr/bin/env node
/**
 * Free-trial REST example for AI Fusion One (3 real calls/client/UTC day, $0 spend).
 *
 * Usage:
 *   node examples/rest-trial.mjs
 */

const URL = "https://theaiworldnetwork.com/v1/data/currency_convert";

const res = await fetch(URL, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    amount: 100,
    from: "USD",
    to: "EUR",
    trial: true,
  }),
});

const data = await res.json();
console.log(`HTTP ${res.status}`);
console.log(JSON.stringify(data, null, 2));
