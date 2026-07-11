---
name: nhb1430
description: >-
  Use when building UI with the nhb1430 NASA design-token system, or when styling
  with nhb- utilities / --nhb- tokens, or composing NASA-manual-faithful (NHB
  1430.2) layouts in plain CSS, Tailwind v4, or UnoCSS. Covers color rules,
  typographic pairing, the grid, and the GPU-safe motion/scroll/PWA experience
  layer — plus the rule-checks that keep output on-system.
---

# nhb1430 — composing with the NASA Graphics Standards system

`nhb1430` renders the 1976 NASA Graphics Standards Manual as CSS tokens + utilities.
Unstyled semantic HTML is already on-system (the base layer styles raw elements), so
**reach for utilities only to override or compose** — not to re-state defaults.
Full contract in `DESIGN.md`; this skill teaches what to reach for per intent.

Prefixes: custom properties `--nhb-*`, utility classes `nhb-*`. Layer order is
`@layer nhb.tokens, nhb.base, nhb.utilities, nhb.motion;`.

## Setup — pick one adapter

**Plain CSS (canonical).**
```js
import "nhb1430";            // tokens + base + utilities + motion
// or just the token layer:
import "nhb1430/tokens.css";
```

**Tailwind v4** (no JS plugin — an `@theme` block mapping tokens to Tailwind
namespaces `--color-*`, `--font-*`, `--text-*`, `--spacing-*`, `--ease-*`,
`--duration-*`, plus `--animate-*` for the enter/exit keyframes):
```css
@import "tailwindcss";
@import "nhb1430/tailwind";
```

**UnoCSS** (compose with `presetWind`/`presetMini` for general utilities; the NASA
preset supplies the theme + the experience layer, every primitive rendering CSS
identical to the plain-CSS build):
```ts
import { presetNhb1430 } from "nhb1430/uno";
export default { presets: [presetNhb1430()] };
```

## Compose by intent

**A heading.** Prefer a real `<h1>`–`<h4>` (base layer already sizes them: h1=display,
h2=title, h3=heading, h4=lead, all Medium). Need a heading look on other markup:
`class="nhb-title nhb-medium"`. Never uppercase it — there is no uppercase utility,
and the manual keeps headings upper-and-lower case.

**A two-column publication grid.** `nhb-grid-2` (CSS grid, gutter gap) inside
`nhb-container`; cap running text with `nhb-measure` (65ch). Body copy is Light/Regular,
headings Medium. Stack rhythm with `nhb-flow` (`> * + *` gets `space-4` top margin).
```html
<article class="nhb-container">
  <div class="nhb-grid-2">
    <section class="nhb-flow nhb-measure"> <h3>…</h3> <p>…</p> </section>
    <section class="nhb-flow nhb-measure"> <p>…</p> </section>
  </div>
</article>
```
Serif publication? Add `nhb-serif` (Garamond, permanent work) or `nhb-serif-news`
(Times, news). Futura body (`nhb-sans-alt`) takes Futura headings — never Helvetica.

**An accent call-to-action.** Red is the single active accent, on white/light only.
```html
<a class="nhb-bg-accent nhb-transition" href="…">Read the report</a>
```
`nhb-bg-accent` sets a red ground **and white text automatically** (encodes the
color rule). For a dark block use `nhb-bg-ink` — also auto-white text, never red.
For a red accent on text/border on a light ground, use `nhb-accent`.

**A scroll reveal.** Enhanced, degrades to visible-immediately:
```html
<section class="nhb-reveal-rise">…</section>   <!-- animation-timeline: view() -->
```
For entrance on mount instead: `nhb-enter-rise` (or `-fade` / `-scale`). Tune travel
with `--nhb-enter-distance` (default 0.75rem). All of it collapses under
`prefers-reduced-motion` via `--nhb-motion-scale` — nothing to wire up.

**A PWA safe-area shell.** `nhb-safe-y`/`nhb-safe-x` (or per-side `nhb-safe-t/r/b/l`)
pad from `env(safe-area-inset-*)`, combined with your `--nhb-pad-*` knobs via `max()`.
Add `nhb-touch` (tap-highlight/select off) and `nhb-momentum` for native scroll feel.
Hide install-only chrome with `nhb-standalone-hide` (`display-mode: standalone`).
For same-document view transitions: `nhb-vt` + set `--nhb-vt-name`.

## Utility quick map

- Type size: `nhb-caption nhb-body nhb-lead nhb-heading nhb-title nhb-display`
- Family: `nhb-sans nhb-sans-alt nhb-serif nhb-serif-news`
- Weight: `nhb-light nhb-regular nhb-medium nhb-bold`
- Foreground: `nhb-ink nhb-ink-muted nhb-accent`
- Ground (auto white text): `nhb-surface nhb-bg-ink nhb-bg-accent`
- Layout: `nhb-container nhb-grid-1..4 nhb-measure nhb-flow`
- Motion: `nhb-transition nhb-enter-{fade,rise,scale} nhb-exit-{fade,rise,scale}`
- Scroll: `nhb-snap-{x,y} nhb-snap-{start,center} nhb-overscroll-contain nhb-scroll-smooth`
- Native: `nhb-safe-{t,r,b,l,x,y} nhb-touch nhb-momentum nhb-standalone-hide`
- Enhanced: `nhb-reveal nhb-reveal-rise nhb-vt`

## Rule-check before finishing UI work

- [ ] Text flush-left / ragged-right — no justify anywhere.
- [ ] Headings upper-and-lower case — never all-caps.
- [ ] Red only on white/very-light grounds; white content on ink/red grounds.
- [ ] Exactly one accent (red); second color is warm gray — no other hues, no pastels.
- [ ] Red is an accent, not a decorative fill at scale; no `red-100…900` (only
      `--nhb-color-red-tint` exists).
- [ ] Nothing animates layout (height/top/margin/padding/width/left) — only
      transform/opacity/filter/clip-path.
- [ ] Body = Light/Regular, headings = Medium; Futura body → Futura headings.
- [ ] Running text capped at the measure (65ch).
