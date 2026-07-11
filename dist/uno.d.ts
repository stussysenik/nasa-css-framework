import type { Preset } from "@unocss/core";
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
/** :root with the custom properties the experience-layer utilities reference. */
export declare function motionRootCss(t: NhbTheme): string;
/** The experience-layer CSS the preset injects — identical to the plain-CSS motion layer utilities. */
export declare function experienceCss(): string;
export declare function presetNhb1430(): Preset;
export default presetNhb1430;
