#!/usr/bin/env node
/**
 * Offline static validator for aifusionone-mcp.
 * Checks manifests, example configs, Markdown relative links, version/count parity,
 * JS syntax, and accidental secret leaks. Zero external dependencies.
 */

import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
let checks = 0;

function assert(cond, msg) {
  checks++;
  if (!cond) errors.push(msg);
}

function readJson(relPath) {
  const full = join(ROOT, relPath);
  try {
    return JSON.parse(readFileSync(full, "utf8"));
  } catch (err) {
    errors.push(`Invalid JSON in ${relPath}: ${err.message}`);
    return null;
  }
}

// 1. Validate core JSON manifests
const pkg = readJson("package.json");
const server = readJson("server.json");
const gemini = readJson("gemini-extension.json");

if (pkg && server && gemini) {
  assert(server.$schema === "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
    "server.json $schema must reference 2025-12-11 server.schema.json");
  assert(server.name === "com.theaiworldnetwork/aifusionone", "server.json name mismatch");
  assert(typeof server.version === "string" && /^\d+\.\d+\.\d+$/.test(server.version),
    "server.json version must be semver x.y.z");
  assert(server.websiteUrl === "https://theaiworldnetwork.com", "server.json websiteUrl mismatch");
  assert(Array.isArray(server.remotes) && server.remotes.length >= 1, "server.json remotes must be non-empty");
  assert(server.remotes[0].type === "streamable-http", "server.json remote type must be streamable-http");
  assert(server.remotes[0].url === "https://theaiworldnetwork.com/mcp", "server.json remote url mismatch");
  assert(server.repository?.url === "https://github.com/aifusionone/aifusionone-mcp",
    "server.json repository.url mismatch");

  const profiles = server._meta?.["com.theaiworldnetwork/profiles"];
  assert(profiles?.default?.tool_count > 0, "server.json default profile tool_count missing");
  assert(profiles?.all?.tool_count > profiles?.default?.tool_count,
    "server.json all profile tool_count must exceed default");

  // Version parity
  assert(pkg.version === server.version, `package.json version (${pkg.version}) != server.json (${server.version})`);
  assert(gemini.version === server.version, `gemini-extension.json version (${gemini.version}) != server.json (${server.version})`);
  assert(gemini.mcpServers?.aifusionone?.httpUrl === "https://theaiworldnetwork.com/mcp",
    "gemini-extension.json httpUrl mismatch");

  // README parity
  const readme = readFileSync(join(ROOT, "README.md"), "utf8");
  assert(readme.includes(server.version), `README.md must mention current version ${server.version}`);
  assert(readme.includes(String(profiles.default.tool_count)),
    `README.md must mention default tool count (${profiles.default.tool_count})`);
  assert(readme.includes(String(profiles.all.tool_count)),
    `README.md must mention full tool count (${profiles.all.tool_count})`);
}

// 2. Validate all examples/*.json
const examplesDir = join(ROOT, "examples");
const exampleFiles = readdirSync(examplesDir).sort();
const jsonExamples = exampleFiles.filter((f) => f.endsWith(".json"));
assert(jsonExamples.length >= 8, `Expected at least 8 example JSON configs, found ${jsonExamples.length}`);

for (const file of jsonExamples) {
  const data = readJson(join("examples", file));
  if (!data) continue;
  const serverEntry = data.mcpServers?.aifusionone || data.servers?.aifusionone;
  assert(Boolean(serverEntry), `examples/${file} must define an 'aifusionone' server entry`);
  const serialized = JSON.stringify(serverEntry);
  assert(serialized.includes("https://theaiworldnetwork.com/mcp"),
    `examples/${file} must reference https://theaiworldnetwork.com/mcp`);
}

// 3. Verify all relative Markdown links resolve to real files
const mdFiles = ["README.md", "CONTRIBUTING.md", "SECURITY.md", "CONSOLIDATION.md", "examples/README.md"];
const linkRe = /\]\(([^)#\s]+)(?:#[^)]+)?\)/g;
for (const relMd of mdFiles) {
  const fullMd = join(ROOT, relMd);
  assert(existsSync(fullMd), `Missing expected Markdown file: ${relMd}`);
  const content = readFileSync(fullMd, "utf8");
  for (const match of content.matchAll(linkRe)) {
    const target = match[1];
    if (/^(https?:|mailto:)/i.test(target)) continue;
    const resolvedTarget = resolve(dirname(fullMd), target);
    assert(existsSync(resolvedTarget), `Broken relative link in ${relMd}: ${target}`);
  }
}

// 4. Syntax-check every .mjs file in examples/, scripts/, test/
for (const dir of ["examples", "scripts", "test"]) {
  const fullDir = join(ROOT, dir);
  if (!existsSync(fullDir)) continue;
  for (const f of readdirSync(fullDir).filter((x) => x.endsWith(".mjs"))) {
    checks++;
    try {
      execFileSync(process.execPath, ["--check", join(fullDir, f)], { stdio: "pipe" });
    } catch (err) {
      errors.push(`Syntax check failed for ${dir}/${f}: ${err.stderr?.toString() || err.message}`);
    }
  }
}

// 5. Secret-leak guard across repository text files
const SECRET_PATTERNS = [
  { name: "GitHub token", re: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/ },
  { name: "Stripe live/test key", re: /\bsk_(?:live|test)_[A-Za-z0-9]{16,}\b/ },
  { name: "AI Fusion One live key", re: /\bafo_[A-Za-z0-9_-]{20,}\b/ },
  { name: "Private key block", re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
];

function walkFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    if (entry === ".git" || entry === "node_modules") continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

for (const file of walkFiles(ROOT)) {
  const content = readFileSync(file, "utf8");
  for (const pat of SECRET_PATTERNS) {
    checks++;
    if (pat.re.test(content)) {
      errors.push(`Potential secret (${pat.name}) detected in ${file}`);
    }
  }
}

if (errors.length > 0) {
  console.error(`FAIL: ${errors.length} validation error(s) out of ${checks} checks:`);
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}

console.log(`PASS: ${checks} static validation checks passed with 0 errors.`);
