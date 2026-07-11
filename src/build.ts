/**
 * nhb1430 build pipeline (spec §8). Zero runtime dependencies (Node built-ins only).
 *
 *   1. Parse + validate tokens/tokens.json (fail loud).
 *   2. Generate the derived tier (src/derive.ts — pure, unit-tested).
 *   3. Emit dist/{tokens.css,index.css,tailwind.css,theme.json}.
 *   4. Deterministic: identical input -> byte-identical output. Compile src/uno.ts via tsc.
 *
 * Run: `node src/build.ts` (Node strips the types).
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { grayRamp, nearestGrayStep, spaceScale, typeScale } from "./derive.ts";
import type { GrayRampConfig, SpaceScaleConfig, TypeScaleConfig } from "./derive.ts";
import { experiencePrimitives, experienceStatic, renderPlainUtilities } from "./experience.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LAYER_ORDER = "@layer nhb.tokens, nhb.base, nhb.utilities, nhb.motion;";
const KNOWN_TYPES = new Set(["color", "fontFamily", "fontWeight", "dimension", "duration", "cubicBezier", "number"]);

// ---- token file shape (validated, then read explicitly) -------------------

interface NhbExt {
  readonly tier?: "source" | "derived";
  readonly provenance?: string;
  readonly confidence?: string;
  readonly oklch?: string;
}
type Node = { readonly [k: string]: unknown } & {
  readonly $value?: unknown;
  readonly $type?: string;
  readonly $extensions?: { readonly nhb?: NhbExt };
};
interface Generators {
  readonly "gray-ramp": GrayRampConfig & { readonly provenance: string };
  readonly "type-scale": TypeScaleConfig & { readonly provenance: string };
  readonly "space-scale": SpaceScaleConfig & { readonly provenance: string };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

/** Walk the token tree; throw on unknown $type or a leaf missing tier/provenance (spec §8.1). */
function validate(node: Node, path: string, inheritedType: string | undefined): void {
  const type = typeof node.$type === "string" ? node.$type : inheritedType;
  if ("$value" in node) {
    if (type === undefined || !KNOWN_TYPES.has(type)) {
      throw new Error(`token ${path}: unknown or missing $type "${String(type)}"`);
    }
    const nhb = node.$extensions?.nhb;
    if (nhb?.tier !== "source" && nhb?.tier !== "derived") {
      throw new Error(`token ${path}: $extensions.nhb.tier must be "source" | "derived"`);
    }
    if (typeof nhb.provenance !== "string" || nhb.provenance.length === 0) {
      throw new Error(`token ${path}: missing provenance`);
    }
    return;
  }
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$")) continue;
    if (!isRecord(child)) throw new Error(`token ${path}.${key}: not an object`);
    validate(child as Node, path === "" ? key : `${path}.${key}`, type);
  }
}

function readTokens(): { root: Node; generators: Generators } {
  const raw = readFileSync(join(ROOT, "tokens", "tokens.json"), "utf8");
  const root = JSON.parse(raw) as Node;
  validate(root, "", undefined);
  const gens = root.$extensions?.nhb === undefined ? undefined : (root.$extensions.nhb as { generators?: Generators }).generators;
  if (gens === undefined) throw new Error("tokens.json: missing $extensions.nhb.generators");
  for (const [name, g] of Object.entries(gens)) {
    if (typeof (g as { provenance?: unknown }).provenance !== "string") {
      throw new Error(`generator ${name}: missing formula note (provenance)`);
    }
  }
  return { root, generators: gens };
}

// ---- typed leaf access ----------------------------------------------------

function leaf(root: Node, ...path: string[]): Node {
  let cur: unknown = root;
  for (const p of path) {
    if (!isRecord(cur)) throw new Error(`missing token ${path.join(".")}`);
    cur = cur[p];
  }
  if (!isRecord(cur) || !("$value" in cur)) throw new Error(`missing token ${path.join(".")}`);
  return cur as Node;
}
function strVal(root: Node, ...path: string[]): string {
  return String(leaf(root, ...path).$value);
}
/** Quote a font-family name only when it contains whitespace (generics stay bare). */
function cssFontName(s: string): string {
  return s.includes(" ") ? `"${s}"` : s;
}
function fontVal(root: Node, ...path: string[]): string {
  const v = leaf(root, ...path).$value;
  return Array.isArray(v) ? v.map((x) => cssFontName(String(x))).join(", ") : String(v);
}
function bezier(root: Node, ...path: string[]): string {
  const v = leaf(root, ...path).$value;
  return Array.isArray(v) ? `cubic-bezier(${v.map(String).join(", ")})` : String(v);
}

// ---- derived model --------------------------------------------------------

interface Model {
  readonly colors: ReadonlyArray<readonly [string, string]>;
  readonly gray: ReturnType<typeof grayRamp>;
  readonly fonts: ReadonlyArray<readonly [string, string]>;
  readonly weights: ReadonlyArray<readonly [string, string]>;
  readonly type: ReturnType<typeof typeScale>;
  readonly space: ReturnType<typeof spaceScale>;
  readonly grid: ReadonlyArray<readonly [string, string]>;
  readonly durations: ReadonlyArray<readonly [string, string]>;
  readonly eases: ReadonlyArray<readonly [string, string]>;
  readonly measure: string;
  readonly grayNearestSource: number;
}

function buildModel(root: Node, gens: Generators): Model {
  const gray = grayRamp(gens["gray-ramp"]);
  return {
    colors: [
      ["red", strVal(root, "color", "red")],
      ["gray", strVal(root, "color", "gray")],
      ["black", strVal(root, "color", "black")],
      ["white", strVal(root, "color", "white")],
      ["red-tint", strVal(root, "color", "red-tint")],
    ],
    gray,
    fonts: [
      ["sans", fontVal(root, "font", "sans")],
      ["sans-alt", fontVal(root, "font", "sans-alt")],
      ["serif", fontVal(root, "font", "serif")],
      ["serif-news", fontVal(root, "font", "serif-news")],
    ],
    weights: [
      ["light", strVal(root, "weight", "light")],
      ["regular", strVal(root, "weight", "regular")],
      ["medium", strVal(root, "weight", "medium")],
      ["bold", strVal(root, "weight", "bold")],
    ],
    type: typeScale(gens["type-scale"]),
    space: spaceScale(gens["space-scale"]),
    grid: [
      ["gutter", strVal(root, "grid", "gutter")],
      ["margin", strVal(root, "grid", "margin")],
    ],
    durations: [
      ["fast", strVal(root, "motion", "duration", "fast")],
      ["base", strVal(root, "motion", "duration", "base")],
      ["slow", strVal(root, "motion", "duration", "slow")],
      ["slower", strVal(root, "motion", "duration", "slower")],
    ],
    eases: [
      ["out", bezier(root, "motion", "ease", "out")],
      ["in-out", bezier(root, "motion", "ease", "in-out")],
      ["exit", bezier(root, "motion", "ease", "exit")],
    ],
    measure: strVal(root, "grid", "measure"),
    grayNearestSource: nearestGrayStep(gray, 0.575),
  };
}

// ---- emitters -------------------------------------------------------------

function rootBlock(m: Model): string {
  const l: string[] = [];
  const p = (k: string, v: string): void => void l.push(`    --nhb-${k}: ${v};`);
  l.push("  :root {");
  l.push("    /* color — source tier */");
  for (const [k, v] of m.colors) p(`color-${k}`, v);
  l.push("    /* warm-gray ramp — derived (OKLCH) */");
  for (const g of m.gray) p(`gray-${g.step}`, g.value);
  l.push("    /* type family — source tier */");
  for (const [k, v] of m.fonts) p(`font-${k}`, v);
  l.push("    /* weight — source tier */");
  for (const [k, v] of m.weights) p(`weight-${k}`, v);
  l.push("    /* fluid type scale + leading — derived */");
  for (const t of m.type) {
    p(`text-${t.name}`, t.size);
    p(`leading-${t.name}`, String(t.leading));
  }
  l.push("    /* space scale — derived (named by multiplier) */");
  for (const s of m.space) p(`space-${s.name}`, s.value);
  l.push("    /* grid + measure — derived */");
  for (const [k, v] of m.grid) p(`grid-${k}`, v);
  p("measure", m.measure);
  l.push("    /* motion — derived (experience layer) */");
  for (const [k, v] of m.durations) p(`duration-${k}`, v);
  for (const [k, v] of m.eases) p(`ease-${k}`, v);
  p("motion-scale", "1");
  l.push("    /* semantic aliases */");
  p("surface", "var(--nhb-color-white)");
  p("ink", "var(--nhb-color-black)");
  p("ink-muted", "var(--nhb-gray-8)");
  p("line", "var(--nhb-gray-3)");
  p("accent", "var(--nhb-color-red)");
  l.push("  }");
  return l.join("\n");
}

function tokensCss(m: Model): string {
  return `${LAYER_ORDER}\n@layer nhb.tokens {\n${rootBlock(m)}\n}\n`;
}

function wrapLayer(name: string, body: string): string {
  const trimmed = body.trim();
  if (trimmed.length === 0) return `@layer ${name} {}\n`;
  return `@layer ${name} {\n${trimmed}\n}\n`;
}

function motionLayerBody(): string {
  const motion = stripComments(readFileSync(join(ROOT, "src", "css", "motion.css"), "utf8"));
  return [
    motion,
    experienceStatic.properties,
    experienceStatic.keyframes,
    renderPlainUtilities(experiencePrimitives),
    experienceStatic.reducedMotion,
  ]
    .filter((s) => s.length > 0)
    .join("\n\n");
}

function indexCss(m: Model): string {
  const base = readFileSync(join(ROOT, "src", "css", "base.css"), "utf8");
  const utilities = readFileSync(join(ROOT, "src", "css", "utilities.css"), "utf8");
  return [
    LAYER_ORDER,
    `@layer nhb.tokens {\n${rootBlock(m)}\n}`,
    wrapLayer("nhb.base", stripComments(base)).trim(),
    wrapLayer("nhb.utilities", stripComments(utilities)).trim(),
    wrapLayer("nhb.motion", motionLayerBody()).trim(),
    "",
  ].join("\n");
}

/** Drop the placeholder banner comments from hand-authored layer files. */
function stripComments(css: string): string {
  return css.replace(/\/\*[^*]*\*\/\s*$/g, "").trim();
}

function tailwindCss(m: Model): string {
  const l: string[] = ["/* nhb1430 — Tailwind v4 adapter. `@import \"tailwindcss\"; @import \"nhb1430/tailwind\";` */", "@theme {"];
  for (const [k, v] of m.colors) l.push(`  --color-${k}: ${v};`);
  for (const g of m.gray) l.push(`  --color-gray-${g.step}: ${g.value};`);
  for (const [k, v] of m.fonts) l.push(`  --font-${k}: ${v};`);
  for (const t of m.type) {
    l.push(`  --text-${t.name}: ${t.size};`);
    l.push(`  --text-${t.name}--line-height: ${t.leading};`);
  }
  for (const s of m.space) l.push(`  --spacing-${s.name}: ${s.value};`);
  for (const [k, v] of m.eases) l.push(`  --ease-${k}: ${v};`);
  for (const [k, v] of m.durations) l.push(`  --duration-${k}: ${v};`);
  for (const prim of experiencePrimitives) {
    if (prim.animate !== undefined) l.push(`  --animate-${prim.name.replace(/^nhb-/, "")}: ${prim.animate};`);
  }
  l.push("}");
  const keyframes = experienceStatic.keyframes.trim();
  return `${l.join("\n")}\n${keyframes ? `\n${keyframes}\n` : ""}`;
}

function themeJson(m: Model): string {
  const colors: Record<string, string> = {};
  for (const [k, v] of m.colors) colors[k] = v;
  for (const g of m.gray) colors[`gray-${g.step}`] = g.value;
  const fontFamily: Record<string, string> = {};
  for (const [k, v] of m.fonts) fontFamily[k] = v;
  const fontSize: Record<string, [string, string]> = {};
  for (const t of m.type) fontSize[t.name] = [t.size, String(t.leading)];
  const spacing: Record<string, string> = {};
  for (const s of m.space) spacing[s.name] = s.value;
  const easing: Record<string, string> = {};
  for (const [k, v] of m.eases) easing[k] = v;
  const duration: Record<string, string> = {};
  for (const [k, v] of m.durations) duration[k] = v;
  const grid: Record<string, string> = {};
  for (const [k, v] of m.grid) grid[k] = v;
  const theme = { colors, fontFamily, fontSize, spacing, easing, duration, grid, measure: m.measure };
  return `${JSON.stringify(theme, null, 2)}\n`;
}

// ---- run ------------------------------------------------------------------

function write(rel: string, content: string): void {
  writeFileSync(join(ROOT, "dist", rel), content);
}

function main(): void {
  const { root, generators } = readTokens();
  const m = buildModel(root, generators);
  write("tokens.css", tokensCss(m));
  write("index.css", indexCss(m));
  write("tailwind.css", tailwindCss(m));
  write("theme.json", themeJson(m));

  const unoSrc = join(ROOT, "src", "uno.ts");
  if (existsSync(unoSrc)) {
    execFileSync("node", [join(ROOT, "node_modules", "typescript", "bin", "tsc"), "-p", join(ROOT, "tsconfig.uno.json")], { stdio: "inherit" });
  }
  process.stdout.write(`nhb1430: built dist/ (source gray -> gray.${m.grayNearestSource})\n`);
}

main();
