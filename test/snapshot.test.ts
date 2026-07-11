import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const ROOT = join(import.meta.dirname, "..");
const SNAP_DIR = join(ROOT, "test", "snapshots");
const ARTIFACTS = ["index.css", "tokens.css", "tailwind.css", "theme.json"] as const;
const UPDATE = process.env["NHB_UPDATE_SNAPSHOTS"] === "1";

for (const name of ARTIFACTS) {
  test(`${name} matches committed snapshot`, () => {
    const actual = readFileSync(join(ROOT, "dist", name), "utf8");
    const snapPath = join(SNAP_DIR, `${name}.snap`);
    if (UPDATE) {
      mkdirSync(SNAP_DIR, { recursive: true });
      writeFileSync(snapPath, actual);
      return;
    }
    const expected = readFileSync(snapPath, "utf8");
    assert.equal(actual, expected, `${name} drifted from snapshot — rebuild or update with NHB_UPDATE_SNAPSHOTS=1`);
  });
}
