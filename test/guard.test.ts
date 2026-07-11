import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const ROOT = join(import.meta.dirname, "..");
const CSS = ["index.css", "tokens.css", "tailwind.css"] as const;

function read(f: string): string {
  return readFileSync(join(ROOT, "dist", f), "utf8");
}

// The invariant (§6): nothing animates or transitions a layout property.
const FORBIDDEN_TRANSITION = /transition[^;{}]*\b(width|height|top|left|right|bottom|margin|padding)\b/i;

test("no shipped CSS transitions a layout property", () => {
  for (const f of CSS) {
    const lines = read(f).split("\n");
    for (const [i, line] of lines.entries()) {
      assert.equal(FORBIDDEN_TRANSITION.test(line), false, `${f}:${i + 1} transitions a layout property: ${line.trim()}`);
    }
  }
});

test("no justify utility exists (flush-left, ragged-right — by construction)", () => {
  for (const f of CSS) assert.equal(read(f).includes("text-align: justify"), false, `${f} must not contain justified text`);
});

test("no uppercase utility exists (upper-and-lower headings — by construction)", () => {
  for (const f of CSS) assert.equal(read(f).includes("text-transform: uppercase"), false, `${f} must not force uppercase`);
});

test("keyframes animate only opacity/transform (compositor-safe)", () => {
  const css = read("index.css");
  const blocks = css.match(/@keyframes[^{]+\{[^@]*?\}\s*\}/gs) ?? [];
  assert.ok(blocks.length >= 6, "expected the six enter/exit keyframes");
  for (const b of blocks) {
    const declared = [...b.matchAll(/([a-z-]+)\s*:/g)].map((x) => x[1]);
    for (const prop of declared) {
      assert.ok(prop === "opacity" || prop === "transform", `keyframe animates non-compositor property: ${prop ?? ""}`);
    }
  }
});
