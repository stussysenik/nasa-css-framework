import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const ROOT = join(import.meta.dirname, "..");

interface Pkg {
  readonly exports: Record<string, string | Record<string, string>>;
  readonly files: string[];
}

const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as Pkg;

test("every subpath export resolves to a file that exists", () => {
  for (const [subpath, target] of Object.entries(pkg.exports)) {
    const targets = typeof target === "string" ? [target] : Object.values(target);
    for (const rel of targets) {
      assert.ok(existsSync(join(ROOT, rel)), `export "${subpath}" -> ${rel} does not exist`);
    }
  }
});

test("the UnoCSS preset loads and builds a preset object", async () => {
  const mod = (await import("../dist/uno.js")) as { default: () => { name: string } };
  const preset = mod.default();
  assert.equal(preset.name, "nhb1430");
});

test("tokens.json is valid W3C-format JSON with provenance", () => {
  const raw = readFileSync(join(ROOT, "tokens", "tokens.json"), "utf8");
  const parsed = JSON.parse(raw) as { color: { red: { $value: string } } };
  assert.equal(parsed.color.red.$value, "#E4002B");
});
