import assert from "node:assert/strict";
import { test } from "node:test";

import { fluidSize, grayRamp, nearestGrayStep, round, spaceScale, typeScale } from "../src/derive.ts";

const RAMP = { hue: 96.3, chromaMax: 0.02, lightnessStart: 0.98, lightnessEnd: 0.18, steps: 10 } as const;

test("round is deterministic and precise", () => {
  assert.equal(round(0.1 + 0.2, 3), 0.3);
  assert.equal(round(1.7104166, 4), 1.7104);
});

test("gray ramp: 10 steps, endpoints, constant hue and chroma", () => {
  const ramp = grayRamp(RAMP);
  assert.equal(ramp.length, 10);
  const first = ramp[0];
  const last = ramp[9];
  assert.ok(first && last);
  assert.equal(first.l, 0.98, "gray.1 lightness");
  assert.equal(first.value, "oklch(0.98 0.02 96.3)");
  assert.equal(last.l, 0.18, "gray.10 lightness");
  for (const s of ramp) {
    assert.equal(s.c, 0.02, "chroma held at <= 0.02");
    assert.equal(s.h, 96.3, "hue held");
  }
});

test("source Warm Gray (L 0.575) lands nearest gray.6", () => {
  assert.equal(nearestGrayStep(grayRamp(RAMP), 0.575), 6);
});

test("fluid type: body and caption are constant, larger sizes clamp", () => {
  assert.equal(fluidSize(1, 1, 360, 1280), "1rem");
  assert.equal(fluidSize(0.75, 0.75, 360, 1280), "0.75rem");
  assert.equal(fluidSize(1.5, 1.96, 360, 1280), "clamp(1.5rem, 1.32rem + 0.8vw, 1.96rem)");
});

test("fluid clamp hits min at 360px and max at 1280px", () => {
  // preferred = intercept + slope*vw; at 360px vw=3.6, at 1280px vw=12.8
  const s = fluidSize(1.25, 1.4, 360, 1280);
  const m = /clamp\((\d+\.?\d*)rem, (-?\d+\.?\d*)rem \+ (\d+\.?\d*)vw, (\d+\.?\d*)rem\)/.exec(s);
  assert.ok(m, `parseable: ${s}`);
  const [, min, intercept, slope, max] = m.map(Number);
  assert.ok(min !== undefined && intercept !== undefined && slope !== undefined && max !== undefined);
  // `<slope>vw` resolves to px (1vw = viewport/100 px); convert to rem (/16) to compare.
  const remAt = (vpPx: number): number => intercept + (slope * (vpPx / 100)) / 16;
  assert.ok(Math.abs(remAt(360) - min) < 0.001, "min at 360px");
  assert.ok(Math.abs(remAt(1280) - max) < 0.001, "max at 1280px");
});

test("type scale produces one entry per named step with leading", () => {
  const scale = typeScale({
    viewportMin: 360,
    viewportMax: 1280,
    steps: { body: { min: 1, max: 1, leading: 1.5 }, title: { min: 1.5, max: 1.96, leading: 1.1 } },
  });
  assert.deepEqual(
    scale.map((s) => s.name),
    ["body", "title"],
  );
  assert.equal(scale[0]?.leading, 1.5);
});

test("space scale: named by multiplier; gutter and margin land correctly", () => {
  const scale = spaceScale({ unitRem: 0.25, multipliers: [1, 2, 3, 4, 5, 6, 8, 10] });
  const byName = new Map(scale.map((s) => [s.name, s.value]));
  assert.equal(byName.get("6"), "1.5rem", "grid.gutter = space.6");
  assert.equal(byName.get("8"), "2rem", "grid.margin = space.8");
  assert.equal(byName.get("3"), "0.75rem", "enter-distance default = space.3");
  assert.equal(byName.has("7"), false, "no space.7 — named by multiplier");
});
