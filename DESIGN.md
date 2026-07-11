# DESIGN.md — `nhb1430`

The design contract for **`nhb1430`**: the 1976 NASA Graphics Standards Manual
(NHB 1430.2) rendered as a CSS design-token system. This file is written for
retrieval — by humans and by agents — and doubles as a repo's root design
reference. Every rule below traces to a manual page; where a rule can be enforced
*by construction* (the utility that would break it does not exist), it is.

---

## 1. The system in one page

**What it is.** A token core plus thin engine adapters plus a GPU-safe experience
layer. No component library, no JS runtime. Unstyled semantic HTML is already
on-system because the base layer styles raw elements from the manual.

**Three layers.**

| Layer | What it does | Where it lives |
|---|---|---|
| Token core | The manual's rules as data (custom properties) | `@layer nhb.tokens` |
| Base | Auto-styles raw semantic HTML to the manual | `@layer nhb.base` |
| Utilities + Experience | Opt-in `nhb-` classes for type, color, grid, motion | `@layer nhb.utilities`, `@layer nhb.motion` |

**Two token tiers.** Every token is either `source` (an archival value from the
manual, with page-level provenance) or `derived` (a web-native value the pipeline
computes, with a formula note).

| Tier | Examples | Provenance |
|---|---|---|
| `source` | `--nhb-color-red` `#E4002B` (PMS 185, p.1.3–1.5), the four typefaces (p.5.3–5.6), weights 300/400/500/700 | Manual page refs |
| `derived` | Warm-gray OKLCH ramp, fluid `clamp()` type scale, `0.25rem` space module, motion tokens | Formula in `build.ts` |

**Adapters.** Plain CSS is canonical (`import "nhb1430"`). Tailwind v4 (`@theme`
block) and UnoCSS (`presetNhb1430()`) derive from the same `tokens/tokens.json`,
the true source. Every experience primitive renders identical CSS across all three
(parity-tested).

**Layer order** — declared at the top of every emitted artifact:

```css
@layer nhb.tokens, nhb.base, nhb.utilities, nhb.motion;
```

All custom properties are prefixed `--nhb-`; all utility classes are prefixed `nhb-`.

---

## 2. Color

### Source colors (manual p.1.3–1.5)

| Token | Value | Notes |
|---|---|---|
| `--nhb-color-red` | `#E4002B` | NASA Red, PMS 185 C match |
| `--nhb-color-gray` | `#7C796C` | NASA Warm Gray, scan-sampled |
| `--nhb-color-black` | `#000000` | one-color reproduction standard |
| `--nhb-color-white` | `#FFFFFF` | reversed reproduction standard |

### Derived color

- **Warm-gray ramp** `--nhb-gray-1 … --nhb-gray-10`: OKLCH, hue `96.3`, chroma
  `0.02`, lightness stepped `0.98 → 0.18`. The source Warm Gray lands nearest
  `--nhb-gray-6`.
- **`--nhb-color-red-tint`**: red at 8% over white (`color-mix in oklab`). The
  **only** red variant — used for `::selection` and focus rings. There is
  deliberately **no red-100…900 ramp**.

### Semantic aliases

`--nhb-surface` (white) · `--nhb-ink` (black) · `--nhb-ink-muted` (gray-8) ·
`--nhb-line` (gray-3) · `--nhb-accent` (red).

### Usage rules (manual p.1.3–1.4, 5.2) — MUST / NEVER

1. **MUST** use red only on white or very light neutral grounds.
   **NEVER** put red on a medium-value or dark ground.
2. On black or very dark grounds, foreground identity elements **MUST** be white.
   **NEVER** red.
3. On a red ground, content **MUST** be white only.
4. **NEVER** introduce pale/pastel colors — no pastel tokens exist.
5. Middle-value warm gray is the designated second / duotone color. **MUST** reach
   for the gray ramp before any other hue.

The ground-color utilities encode rules 2–3 by construction: `nhb-bg-ink` and
`nhb-bg-accent` **set white text automatically**. There is no red ramp to misuse
(rule 1, p.1.3, "should not be used with other bright saturated colors").

---

## 3. Typography

### Typefaces (source)

| Token | Utility | Stack | Use (manual) |
|---|---|---|---|
| `--nhb-font-sans` | `nhb-sans` | Helvetica Neue → Helvetica → Arial | p.5.3 — the primary identity family |
| `--nhb-font-sans-alt` | `nhb-sans-alt` | Futura → Century Gothic | p.5.4 — catalog/brochure |
| `--nhb-font-serif` | `nhb-serif` | Garamond → EB Garamond → Georgia | p.5.5 — high-quality/permanent publications |
| `--nhb-font-serif-news` | `nhb-serif-news` | Times New Roman → Times | p.5.6 — news-oriented publications |

Weights (source): `--nhb-weight-light` 300 · `--nhb-weight-regular` 400 ·
`--nhb-weight-medium` 500 · `--nhb-weight-bold` 700. Utilities: `nhb-light`,
`nhb-regular`, `nhb-medium`, `nhb-bold`.

### Pairing rules (manual p.5.2–5.6)

- **MUST** pair Light/Regular body text with **Medium** headings (the Helvetica
  identity pair).
- Futura text (`nhb-sans-alt`) **MUST** take Futura Demibold headings. **NEVER**
  set Helvetica headings over Futura body text (p.5.4).
- Garamond (`nhb-serif`) for high-quality/permanent work; Times (`nhb-serif-news`)
  for news-oriented work.

### Fluid scale (derived)

Fluid `clamp()` between 360–1280px viewports; each size pairs with a leading token.

| Utility | Size token | Leading |
|---|---|---|
| `nhb-caption` | `--nhb-text-caption` 0.75rem | 1.4 |
| `nhb-body` | `--nhb-text-body` 1rem | 1.5 |
| `nhb-lead` | `--nhb-text-lead` | 1.45 |
| `nhb-heading` | `--nhb-text-heading` | 1.25 |
| `nhb-title` | `--nhb-text-title` | 1.1 |
| `nhb-display` | `--nhb-text-display` (max 2.74rem) | 1.1 |

Body leading deviates to 1.5 (screen readability / WCAG) from the manual's
size+1pt minimum; `title`/`display` hold the tighter 1.1.

### By construction

- **Flush left, ragged right, always.** There is no `justify` utility and no
  `text-align: justify` anywhere (manual p.5.2).
- **Upper-and-lower case headings, always.** There is no `uppercase` utility and
  no `text-transform: uppercase` anywhere (manual p.5.2).

The base layer maps raw HTML on-system: `h1`=display, `h2`=title, `h3`=heading,
`h4`=lead (all Medium weight); `body` is Helvetica ink-on-white, flush-left;
`p/ul/ol/blockquote` clamp to the measure; `a` is ink text with a red underline
that turns fully red on hover; `::selection` is red-tint; `:focus-visible` is a
red outline.

---

## 4. Grid & layout

- **Space module (derived).** `--nhb-space-*`, unit `0.25rem`, named by multiplier:
  `1,2,3,4,5,6,8,10,12,14,16,20,24,32,40,48`. The gaps (7, 9, 11, …) are
  deliberate — the scale steps, it does not enumerate every integer.
- **Grid.** `--nhb-grid-gutter` 1.5rem, `--nhb-grid-margin` 2rem. Utilities
  `nhb-grid-1 … nhb-grid-4` are CSS grids at 1–4 columns with the gutter as gap
  (manual p.5.16–5.20). `nhb-container` applies margin defaults.
- **Measure.** `--nhb-measure` 65ch; `nhb-measure` caps `max-inline-size`. The
  base layer already applies it to running text.
- **Vertical rhythm.** `nhb-flow` sets `margin-block-start: var(--nhb-space-4)` on
  `> * + *`.
- **Portrait-first** is guidance (the manual prefers vertical formats, p.5.2) —
  documented, **not** enforced.

---

## 5. Motion & experience

The 1976 manual says nothing about motion; this layer extends its *discipline*
(few rules, strictly followed) to interaction.

### The invariant (MUST — enforced by construction)

**No shipped utility ever animates or transitions a layout property**
(width/height/top/left/margin/padding). The only animatable properties used
anywhere are `transform`, `opacity`, `filter`, `clip-path`. There is no
`transition: all`. A guard test greps `dist/` to keep this true.

### Reduced-motion collapse

Every duration is `calc(<token> * var(--nhb-motion-scale, 1))`. Under
`prefers-reduced-motion: reduce`, `--nhb-motion-scale` collapses to `0.01` and all
token-built motion becomes imperceptible — free accessibility for downstream code.
Tokens: `--nhb-duration-fast/base/slow/slower` = 120/200/320/480ms;
`--nhb-ease-out/in-out/exit`; `--nhb-enter-distance` (0.75rem, user-tunable).

### Tier split

*Core* works on Baseline 2023. *Enhanced* is wrapped in `@supports` and degrades
to static/visible — never broken.

| Group | Primitives | Tier |
|---|---|---|
| Transition | `nhb-transition` (transform+opacity only) | core |
| Enter | `nhb-enter-fade` `nhb-enter-rise` `nhb-enter-scale` | core |
| Exit | `nhb-exit-fade` `nhb-exit-rise` `nhb-exit-scale` | core |
| Scroll snap | `nhb-snap-x` `nhb-snap-y` `nhb-snap-start` `nhb-snap-center` `nhb-overscroll-contain` `nhb-scroll-smooth` | core |
| Native / PWA | `nhb-safe-t/r/b/l/x/y` `nhb-touch` `nhb-momentum` `nhb-standalone-hide` | core |
| Scroll-driven | `nhb-reveal` `nhb-reveal-rise` (via `animation-timeline: view()`) | enhanced |
| View transition | `nhb-vt` (`view-transition-name` from `--nhb-vt-name`) | enhanced |

Safe-area utilities combine `env(safe-area-inset-*)` with the user knobs
`--nhb-pad-{t,r,b,l}` via `max()`. `nhb-standalone-hide` hides its element when
running as an installed PWA (`display-mode: standalone`).

---

## 6. Off-system smells

If any of these appear, the output has drifted from the manual — fix at the source,
not with an override:

- [ ] **Justified text** (`text-align: justify`) — must be flush-left/ragged-right.
- [ ] **All-caps headings** (`text-transform: uppercase`) — must be upper-and-lower.
- [ ] **Red on a dark or medium ground** — red belongs on white/very-light only.
- [ ] **Red used decoratively at scale** — red is a single active accent, not a fill.
- [ ] **More than one accent color** — one accent (red); second color is warm gray.
- [ ] **Pastel / pale surfaces** — no pastel tokens exist; don't invent them.
- [ ] **Animated `height`/`top`/`margin`/`padding`/`width`/`left`** — only
      transform/opacity/filter/clip-path may animate.
- [ ] **A red ramp** (`red-100…900`) — the only red variant is `--nhb-color-red-tint`.
