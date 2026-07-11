/**
 * UnoCSS adapter (spec §5). `presetNhb1430()` exposes the NASA theme (from dist/theme.json)
 * and re-emits the experience layer (spec §6) through the SAME renderer the plain-CSS build
 * uses, so every primitive exists in both adapters with identical CSS (the parity rule).
 *
 * Compose with presetWind/presetMini for general utility generation; this preset supplies
 * the theme + the experience layer.
 */
import { readFileSync } from "node:fs";

import type { Preset } from "@unocss/core";

import { experiencePrimitives, experienceStatic, renderPlainUtilities } from "./experience.ts";

interface NhbTheme {
  readonly colors: Record<string, string>;
  readonly fontFamily: Record<string, string>;
  readonly fontSize: Record<string, [string, string]>;
  readonly spacing: Record<string, string>;
  readonly easing: Record<string, string>;
  readonly duration: Record<string, string>;
  readonly grid: Record<string, string>;
  readonly measure: string;
}

/** Loaded from dist/theme.json, which sits beside the compiled dist/uno.js at runtime. */
function loadTheme(): NhbTheme {
  const url = new URL("./theme.json", import.meta.url);
  return JSON.parse(readFileSync(url, "utf8")) as NhbTheme;
}

/** :root with the custom properties the experience-layer utilities reference. */
export function motionRootCss(t: NhbTheme): string {
  const decls: string[] = [];
  for (const [k, v] of Object.entries(t.duration)) decls.push(`  --nhb-duration-${k}: ${v};`);
  for (const [k, v] of Object.entries(t.easing)) decls.push(`  --nhb-ease-${k}: ${v};`);
  decls.push("  --nhb-motion-scale: 1;");
  decls.push("  --nhb-enter-distance: 0.75rem;");
  return `:root {\n${decls.join("\n")}\n}`;
}

/** The experience-layer CSS the preset injects — identical to the plain-CSS motion layer utilities. */
export function experienceCss(): string {
  return [experienceStatic.properties, experienceStatic.keyframes, renderPlainUtilities(experiencePrimitives), experienceStatic.reducedMotion].join("\n\n");
}

export function presetNhb1430(): Preset {
  const t = loadTheme();
  return {
    name: "nhb1430",
    theme: {
      colors: t.colors,
      fontFamily: t.fontFamily,
      fontSize: t.fontSize,
      spacing: t.spacing,
    },
    preflights: [
      { layer: "nhb.tokens", getCSS: () => motionRootCss(t) },
      { layer: "nhb.motion", getCSS: () => experienceCss() },
    ],
  };
}

export default presetNhb1430;
