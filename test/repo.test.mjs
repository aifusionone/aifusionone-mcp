import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (p) => JSON.parse(readFileSync(join(ROOT, p), "utf8"));

test("server.json conforms to MCP Registry 2025-12-11 schema fields", () => {
  const s = readJson("server.json");
  assert.equal(s.$schema, "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json");
  assert.equal(s.name, "com.theaiworldnetwork/aifusionone");
  assert.equal(s.websiteUrl, "https://theaiworldnetwork.com");
  assert.equal(s.repository.url, "https://github.com/aifusionone/aifusionone-mcp");
  assert.equal(s.remotes[0].type, "streamable-http");
  assert.equal(s.remotes[0].url, "https://theaiworldnetwork.com/mcp");
  assert.equal(s._meta["com.theaiworldnetwork/profiles"].default.tool_count, 31);
  assert.equal(s._meta["com.theaiworldnetwork/profiles"].all.tool_count, 376);
});

test("gemini-extension.json and package.json match server.json version", () => {
  const s = readJson("server.json");
  const g = readJson("gemini-extension.json");
  const p = readJson("package.json");
  assert.equal(g.version, s.version);
  assert.equal(p.version, s.version);
  assert.equal(g.mcpServers.aifusionone.httpUrl, "https://theaiworldnetwork.com/mcp");
});

test("all example JSON client configs parse cleanly and target canonical MCP URL", () => {
  const dir = join(ROOT, "examples");
  const jsonFiles = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  assert.ok(jsonFiles.length >= 9, `expected >= 9 example configs, got ${jsonFiles.length}`);
  for (const file of jsonFiles) {
    const cfg = readJson(join("examples", file));
    const entry = cfg.mcpServers?.aifusionone || cfg.servers?.aifusionone;
    assert.ok(entry, `${file} missing aifusionone server entry`);
    assert.ok(
      JSON.stringify(entry).includes("https://theaiworldnetwork.com/mcp"),
      `${file} must point to https://theaiworldnetwork.com/mcp`
    );
  }
});

test("essential repository hygiene files exist", () => {
  for (const f of ["README.md", "CONTRIBUTING.md", "SECURITY.md", "CONSOLIDATION.md", "LICENSE", ".github/workflows/validate.yml"]) {
    assert.ok(existsSync(join(ROOT, f)), `missing ${f}`);
  }
});

test("scripts/validate.mjs exits 0", () => {
  const out = execFileSync(process.execPath, [join(ROOT, "scripts/validate.mjs")], { encoding: "utf8" });
  assert.match(out, /^PASS:/);
});
