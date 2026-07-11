# nhb1430

**The 1976 NASA Graphics Standards Manual (NHB 1430.2) as a design-token system.**

A token core, engine adapters (plain CSS, Tailwind v4, UnoCSS), and a GPU-safe
experience layer for motion, scroll, and native/PWA feel. No component library, no
JS runtime. Unstyled semantic HTML is already on-system — the base layer styles raw
elements straight from the manual. Where the manual sets a rule, `nhb1430` enforces
it *by construction*: the utility that would break it simply does not exist.

## Install

```sh
npm i nhb1430
# or
pnpm add nhb1430
```

## Quick start — pick an adapter

**Plain CSS (canonical).** Full build = tokens + base + utilities + motion.
```js
import "nhb1430";
// or the token layer alone:
import "nhb1430/tokens.css";
```

**Tailwind v4** (no JS plugin):
```css
@import "tailwindcss";
@import "nhb1430/tailwind";
```

**UnoCSS** (compose with `presetWind`/`presetMini` for general utilities):
```ts
import { presetNhb1430 } from "nhb1430/uno";
export default { presets: [presetNhb1430()] };
```

Every experience-layer primitive renders identical CSS across all three adapters
(parity-tested). `tokens/tokens.json` (W3C design-tokens format, with provenance) is
the true source; plain CSS is canonical.

## Cheat-sheet

**Tokens** (all `--nhb-*`): colors `red #E4002B` / `gray #7C796C` / `black` / `white`
(+ `red-tint`); warm-gray ramp `gray-1…gray-10`; families `font-sans` (Helvetica),
`font-sans-alt` (Futura), `font-serif` (Garamond), `font-serif-news` (Times); weights
`300/400/500/700`; fluid type `text-caption…text-display` (+ `leading-*`); space
`space-1…space-48` (unit 0.25rem); grid `grid-gutter`/`grid-margin`/`measure` (65ch);
motion `duration-*`/`ease-*`/`motion-scale`/`enter-distance`; semantic `surface`,
`ink`, `ink-muted`, `line`, `accent`.

**Utilities** (all `nhb-*`):

| Group | Classes |
|---|---|
| Type | `caption body lead heading title display` |
| Family / weight | `sans sans-alt serif serif-news` · `light regular medium bold` |
| Color | `ink ink-muted accent` · grounds `surface bg-ink bg-accent` (auto white text) |
| Layout | `container grid-1..4 measure flow` |
| Motion | `transition enter-{fade,rise,scale} exit-{fade,rise,scale}` |
| Scroll | `snap-{x,y} snap-{start,center} overscroll-contain scroll-smooth` |
| Native | `safe-{t,r,b,l,x,y} touch momentum standalone-hide` |
| Enhanced | `reveal reveal-rise vt` (behind `@supports`, degrade gracefully) |

**On-system by construction:** flush-left/ragged-right always (no justify utility);
upper-and-lower-case headings always (no uppercase utility); red is a single accent
(no `red-100…900` ramp); nothing animates a layout property (only
transform/opacity/filter/clip-path). Motion collapses under
`prefers-reduced-motion` via `--nhb-motion-scale`.

## Learn more

- **[DESIGN.md](./DESIGN.md)** — the design contract: color/type/grid/motion rules
  as MUST/NEVER, token provenance, and an "off-system smells" checklist.
- **[SKILL.md](./SKILL.md)** — a Claude-format skill: compose UI by intent, adapter
  recipes, and a pre-ship rule-check.

## Non-affiliation

**Not affiliated with, endorsed by, or sponsored by NASA.** The NHB 1430.2 manual is
a public-domain work of the U.S. Government; this package is an independent rendering
of its *rules* as design tokens. **No NASA insignia, seal, or logotype (the "worm")
is included** — those marks are protected by federal regulation (14 CFR 1221).
Specimen pages use a neutral placeholder wordmark.

## License

Package code is **MIT** licensed. Version **0.1.0** (v0.x semver — dogfood-first,
publish-ready).
