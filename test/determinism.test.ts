import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const ROOT = join(import.meta.dirname, "..");
const ARTIFACTS = ["index.css", "tokens.css", "tailwind.css", "theme.json"] as const;

function build(): void {
  execFileSync("node", [join(ROOT, "src", "build.ts")], { stdio: "pipe" });
}
function snapshot(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of ARTIFACTS) out[f] = readFileSync(join(ROOT, "dist", f), "utf8");
  return out;
}

test("build is deterministic: identical input -> byte-identical dist", () => {
  build();
  const first = snapshot();
  build();
  const second = snapshot();
  assert.deepEqual(second, first);
});
