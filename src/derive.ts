/**
 * Derived-tier math for nhb1430. Pure functions only — no IO, no side effects —
 * so the build is deterministic and each rule is unit-testable (spec §8.2).
 *
 * Formulas are the single source of truth for the derived tier; their PARAMETERS
 * live as data in tokens.json ($extensions.nhb.generators). Values produced here
 * appear only in generated artifacts (spec §4.2).
 */

/** Deterministic fixed-precision round: 0.1 + 0.2 -> 0.3, never 0.30000000000000004. */
export function round(n: number, dp: number): number {
  return Number.parseFloat(n.toFixed(dp));
}

export interface GrayRampConfig {
  readonly hue: number;
  readonly chromaMax: number;
  readonly lightnessStart: number;
  readonly lightnessEnd: number;
  readonly steps: number;
}

export interface GrayStep {
  readonly step: number;
  readonly l: number;
  readonly c: number;
  readonly h: number;
  readonly value: string;
}

/**
 * Warm-gray ramp in OKLCH. Holds source hue and chroma (clamped <= chromaMax);
 * lightness steps linearly from start (gray.1) to end (gray.10). Source Warm Gray
 * (L 0.575) lands nearest gray.6.
 */
export function grayRamp(cfg: GrayRampConfig): readonly GrayStep[] {
  const out: GrayStep[] = [];
  const span = cfg.steps - 1;
  for (let i = 0; i < cfg.steps; i++) {
    const l = round(cfg.lightnessStart + (cfg.lightnessEnd - cfg.lightnessStart) * (i / span), 3);
    const c = round(Math.min(cfg.chromaMax, cfg.chromaMax), 3);
    const h = round(cfg.hue, 1);
    out.push({ step: i + 1, l, c, h, value: `oklch(${l} ${c} ${h})` });
  }
  return out;
}

/** Index (1-based) of the ramp step whose lightness is closest to a target L. */
export function nearestGrayStep(ramp: readonly GrayStep[], targetL: number): number {
  let best = ramp[0];
  if (best === undefined) throw new Error("empty ramp");
  for (const s of ramp) {
    if (Math.abs(s.l - targetL) < Math.abs(best.l - targetL)) best = s;
  }
  return best.step;
}

export interface TypeStepConfig {
  readonly min: number;
  readonly max: number;
  readonly leading: number;
}

export interface TypeScaleConfig {
  readonly viewportMin: number;
  readonly viewportMax: number;
  readonly steps: Readonly<Record<string, TypeStepConfig>>;
}

export interface TypeStep {
  readonly name: string;
  readonly size: string;
  readonly leading: number;
}

/**
 * Fluid font size as a `clamp()`. math is implicit inside clamp() (no calc()).
 * When min === max the size is constant (body/caption do not shrink).
 * At viewportMin the size is `min` rem; at viewportMax it is `max` rem; assumes 16px root.
 */
export function fluidSize(min: number, max: number, viewportMin: number, viewportMax: number): string {
  if (min === max) return `${round(max, 4)}rem`;
  const remPx = 16;
  const slopePx = ((max - min) * remPx) / (viewportMax - viewportMin);
  const slopeVw = round(slopePx * 100, 4);
  const interceptRem = round(min - (slopePx * viewportMin) / remPx, 4);
  return `clamp(${round(min, 4)}rem, ${interceptRem}rem + ${slopeVw}vw, ${round(max, 4)}rem)`;
}

export function typeScale(cfg: TypeScaleConfig): readonly TypeStep[] {
  return Object.entries(cfg.steps).map(([name, s]) => ({
    name,
    size: fluidSize(s.min, s.max, cfg.viewportMin, cfg.viewportMax),
    leading: s.leading,
  }));
}

export interface SpaceScaleConfig {
  readonly unitRem: number;
  readonly multipliers: readonly number[];
}

export interface SpaceStep {
  readonly name: string;
  readonly value: string;
}

/** Space scale; tokens are named by their multiplier (space.6 = unit x 6 = 1.5rem). */
export function spaceScale(cfg: SpaceScaleConfig): readonly SpaceStep[] {
  return cfg.multipliers.map((m) => ({ name: String(m), value: `${round(cfg.unitRem * m, 4)}rem` }));
}
