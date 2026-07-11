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
export declare const experiencePrimitives: readonly Primitive[];
export declare const experienceStatic: {
    readonly properties: string;
    readonly keyframes: string;
    readonly reducedMotion: string;
};
/** Render primitives as plain-CSS rules. Used by BOTH adapters so their CSS is identical. */
export declare function renderPlainUtilities(prims: readonly Primitive[]): string;
