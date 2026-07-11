/**
 * Experience layer (spec §6) as shared data. build.ts renders these into the plain-CSS
 * motion layer; uno.ts renders the SAME data into the preset — so every primitive exists
 * in both adapters with identical CSS, by construction (the adapter-parity rule, §5).
 *
 * The invariant (§6): no primitive animates or transitions a layout property. The only
 * animatable properties used anywhere below are transform, opacity, filter, clip-path.
 */

export interface Primitive {
  /** Class name, prefix included. */
  readonly name: string;
  readonly tier: "core" | "enhanced";
  /** Declaration body (no selector, no braces). */
  readonly css: string;
  /** Wrap the rule in `@supports (<cond>)`. */
  readonly supports?: string;
  /** Wrap the rule in `@media (<cond>)`. */
  readonly media?: string;
  /** Tailwind `--animate-<key>` value, when this primitive is an animation. */
  readonly animate?: string;
}

/** Token-driven duration that collapses under reduced motion via --nhb-motion-scale. */
const DUR = "calc(var(--nhb-duration-base) * var(--nhb-motion-scale, 1))";

export const experiencePrimitives: readonly Primitive[] = [
  // --- motion / core ---
  { name: "nhb-transition", tier: "core", css: `transition-property: transform, opacity; transition-timing-function: var(--nhb-ease-out); transition-duration: ${DUR};` },
  { name: "nhb-enter-fade", tier: "core", css: `animation: nhb-enter-fade ${DUR} var(--nhb-ease-out) both;`, animate: `nhb-enter-fade ${DUR} var(--nhb-ease-out) both` },
  { name: "nhb-enter-rise", tier: "core", css: `animation: nhb-enter-rise ${DUR} var(--nhb-ease-out) both;`, animate: `nhb-enter-rise ${DUR} var(--nhb-ease-out) both` },
  { name: "nhb-enter-scale", tier: "core", css: `animation: nhb-enter-scale ${DUR} var(--nhb-ease-out) both;`, animate: `nhb-enter-scale ${DUR} var(--nhb-ease-out) both` },
  { name: "nhb-exit-fade", tier: "core", css: `animation: nhb-exit-fade ${DUR} var(--nhb-ease-exit) both;`, animate: `nhb-exit-fade ${DUR} var(--nhb-ease-exit) both` },
  { name: "nhb-exit-rise", tier: "core", css: `animation: nhb-exit-rise ${DUR} var(--nhb-ease-exit) both;`, animate: `nhb-exit-rise ${DUR} var(--nhb-ease-exit) both` },
  { name: "nhb-exit-scale", tier: "core", css: `animation: nhb-exit-scale ${DUR} var(--nhb-ease-exit) both;`, animate: `nhb-exit-scale ${DUR} var(--nhb-ease-exit) both` },
  // --- scroll / core ---
  { name: "nhb-snap-x", tier: "core", css: "scroll-snap-type: x mandatory;" },
  { name: "nhb-snap-y", tier: "core", css: "scroll-snap-type: y mandatory;" },
  { name: "nhb-snap-start", tier: "core", css: "scroll-snap-align: start;" },
  { name: "nhb-snap-center", tier: "core", css: "scroll-snap-align: center;" },
  { name: "nhb-overscroll-contain", tier: "core", css: "overscroll-behavior: contain;" },
  { name: "nhb-scroll-smooth", tier: "core", css: "scroll-behavior: smooth;" },
  // --- native / core ---
  { name: "nhb-safe-t", tier: "core", css: "padding-top: max(var(--nhb-pad-t, 0px), env(safe-area-inset-top, 0px));" },
  { name: "nhb-safe-r", tier: "core", css: "padding-right: max(var(--nhb-pad-r, 0px), env(safe-area-inset-right, 0px));" },
  { name: "nhb-safe-b", tier: "core", css: "padding-bottom: max(var(--nhb-pad-b, 0px), env(safe-area-inset-bottom, 0px));" },
  { name: "nhb-safe-l", tier: "core", css: "padding-left: max(var(--nhb-pad-l, 0px), env(safe-area-inset-left, 0px));" },
  { name: "nhb-safe-x", tier: "core", css: "padding-left: max(var(--nhb-pad-l, 0px), env(safe-area-inset-left, 0px)); padding-right: max(var(--nhb-pad-r, 0px), env(safe-area-inset-right, 0px));" },
  { name: "nhb-safe-y", tier: "core", css: "padding-top: max(var(--nhb-pad-t, 0px), env(safe-area-inset-top, 0px)); padding-bottom: max(var(--nhb-pad-b, 0px), env(safe-area-inset-bottom, 0px));" },
  { name: "nhb-touch", tier: "core", css: "touch-action: manipulation; -webkit-tap-highlight-color: transparent; user-select: none;" },
  { name: "nhb-momentum", tier: "core", css: "overscroll-behavior: contain; -webkit-overflow-scrolling: touch;" },
  { name: "nhb-standalone-hide", tier: "core", media: "(display-mode: standalone)", css: "display: none;" },
  // --- enhanced (behind @supports; absent -> degrades to static/visible) ---
  { name: "nhb-reveal", tier: "enhanced", supports: "(animation-timeline: view())", css: "animation: nhb-enter-fade linear both; animation-timeline: view(); animation-range: entry 0% entry 60%;" },
  { name: "nhb-reveal-rise", tier: "enhanced", supports: "(animation-timeline: view())", css: "animation: nhb-enter-rise linear both; animation-timeline: view(); animation-range: entry 0% entry 60%;" },
  { name: "nhb-vt", tier: "enhanced", supports: "(view-transition-name: none)", css: "view-transition-name: var(--nhb-vt-name);" },
];

export const experienceStatic = {
  properties: [
    '@property --nhb-motion-scale { syntax: "<number>"; inherits: true; initial-value: 1; }',
    '@property --nhb-enter-distance { syntax: "<length>"; inherits: false; initial-value: 0.75rem; }',
  ].join("\n"),
  keyframes: [
    "@keyframes nhb-enter-fade { from { opacity: 0; } to { opacity: 1; } }",
    "@keyframes nhb-enter-rise { from { opacity: 0; transform: translateY(var(--nhb-enter-distance, 0.75rem)); } to { opacity: 1; transform: none; } }",
    "@keyframes nhb-enter-scale { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: none; } }",
    "@keyframes nhb-exit-fade { from { opacity: 1; } to { opacity: 0; } }",
    "@keyframes nhb-exit-rise { from { opacity: 1; transform: none; } to { opacity: 0; transform: translateY(var(--nhb-enter-distance, 0.75rem)); } }",
    "@keyframes nhb-exit-scale { from { opacity: 1; transform: none; } to { opacity: 0; transform: scale(0.96); } }",
  ].join("\n"),
  reducedMotion: [
    "@media (prefers-reduced-motion: reduce) {",
    "  :root { --nhb-motion-scale: 0.01; }",
    "  .nhb-scroll-smooth { scroll-behavior: auto; }",
    "  .nhb-reveal, .nhb-reveal-rise { animation: none; }",
    "}",
  ].join("\n"),
} as const;

/** Render primitives as plain-CSS rules. Used by BOTH adapters so their CSS is identical. */
export function renderPlainUtilities(prims: readonly Primitive[]): string {
  return prims
    .map((p) => {
      const rule = `.${p.name} { ${p.css} }`;
      if (p.supports !== undefined) return `@supports ${p.supports} {\n  ${rule}\n}`;
      if (p.media !== undefined) return `@media ${p.media} {\n  ${rule}\n}`;
      return rule;
    })
    .join("\n");
}
