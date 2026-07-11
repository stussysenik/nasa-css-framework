import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import presetNhb1430, { experienceCss } from "../dist/uno.js";
import { experiencePrimitives, renderPlainUtilities } from "../src/experience.ts";

const ROOT = join(import.meta.dirname, "..");
const index = readFileSync(join(ROOT, "dist", "index.css"), "utf8");

test("adapter parity: UnoCSS preset experience CSS == plain-CSS declarations", () => {
  const plain = renderPlainUtilities(experiencePrimitives);
  assert.ok(index.includes(plain), "plain-CSS index.css contains the shared experience utilities");
  assert.ok(experienceCss().includes(plain), "UnoCSS preset emits the identical experience utilities");
});

test("every experience primitive exists in both adapters by name", () => {
  const uno = experienceCss();
  for (const p of experiencePrimitives) {
    assert.ok(index.includes(`.${p.name}`), `plain CSS missing .${p.name}`);
    assert.ok(uno.includes(`.${p.name}`), `UnoCSS preset missing .${p.name}`);
  }
});

test("preset exposes the NASA theme and two preflights", () => {
  const p = presetNhb1430();
  assert.equal(p.name, "nhb1430");
  assert.equal(p.preflights?.length, 2);
});
