# SPEC — `nhb1430`

**The 1976 NASA Graphics Standards Manual (NHB 1430.2) as a design-token system**, with
engine adapters (plain CSS, Tailwind v4, UnoCSS) and a GPU-safe experience layer for
motion, scroll, and native/PWA feel.

This spec is the implementation contract for the implementing agent (Opus 4.8). Every
decision below was resolved in an interview with the owner; do not re-litigate them.
Where the spec says MUST, verification gates enforce it.

---

## 1. Intent

Not another utility framework. Three things, layered:

1. **Token core** — the manual's rule system as data (W3C design-tokens JSON with
   provenance), the single source of truth.
2. **Adapters** — thin derivations for the engines people already use: a canonical
   plain-CSS build, a Tailwind v4 `@theme` file, a UnoCSS preset.
3. **Experience layer** — compositor-safe primitives for motion, scroll, and
   native/PWA feel. The 1976 manual says nothing about motion; this layer extends its
   *discipline* (few rules, strictly followed) to interaction.

Equal-priority consumer: **LLM agents.** The package ships a machine-readable design
contract (tokens JSON + `DESIGN.md` + `SKILL.md`) so that any inference over it
produces on-system output by default. Where possible, rules are enforced **by
construction** (the utility that would violate the manual simply does not exist)
rather than by documentation.

### Non-goals (v1)

- No component library (buttons, cards). Tokens + utilities + rules only.
- No JS runtime. Zero runtime dependencies. The only executable code is the build
  script and the UnoCSS preset definition (build-time).
- No MCP server (deferred; the shipped JSON/MD artifacts are designed so a server can
  wrap them later without change).
- No NASA logotype assets. The worm is protected by federal regulation (14 CFR 1221);
  the package MUST NOT ship logotype SVGs/images. Specimen pages use a neutral
  placeholder wordmark.
- No dark theme in v1 (the manual's color program is inherently light-surface; a dark
  scheme would be invention). Token architecture must not preclude one later.

## 2. Locked decisions

| # | Decision |
|---|----------|
| 1 | Dogfood-first, publish-ready: npm-publishable quality, v0.x semver, validated in a real project before any announcement |
| 2 | Single package **`nhb1430`** with subpath exports; no monorepo |
| 3 | Agent contract = tokens JSON + `DESIGN.md` + `SKILL.md` shipped in the package; MCP deferred |
| 4 | Token fidelity: two tiers — archival `source` values with page-level provenance, web-native `derived` values |
| 5 | Typeface: zero bytes shipped; system Helvetica stack default, swappable via token; Inter documented as pinned pairing |
| 6 | Adapters: all three in v1; plain CSS is canonical, others derive; tokens JSON is the true source |
| 7 | Experience layer: full scope (motion + scroll + native), two tiers — core (Baseline-safe) and enhanced (behind `@supports`), never broken |
| 8 | Pipeline: one small strictly-typed TS build script, zero runtime deps, deterministic output |
| 9 | Done = snapshot tests + specimen page + zero-error gates (§9) |
| 10 | Token values come from the curated table in this spec (§4) — do NOT re-derive from the PDF |
| 11 | Name `nhb1430`; README carries a non-affiliation disclaimer |

## 3. Package layout

```
nhb1430/
├── package.json          # name: nhb1430, type: module, sideEffects: ["*.css"]
├── tokens/
│   └── tokens.json       # W3C design-tokens format + $extensions.nhb.provenance
├── src/
│   ├── build.ts          # the pipeline (§8)
│   ├── css/              # hand-authored layer sources consumed by build.ts
│   │   ├── base.css      # @layer nhb.base — element defaults from the manual
│   │   ├── utilities.css # @layer nhb.utilities — grid/type/color utilities
│   │   └── motion.css    # @layer nhb.motion — experience layer (§6)
│   └── uno.ts            # UnoCSS preset factory (imports generated theme)
├── dist/                 # generated, committed (consumers may deep-link)
│   ├── index.css         # canonical build: tokens + base + utilities + motion
│   ├── tokens.css        # @layer nhb.tokens only (custom properties)
│   ├── tailwind.css      # Tailwind v4 @theme block
│   ├── theme.json        # flat token map consumed by uno.ts
│   └── uno.js / uno.d.ts # compiled preset
├── DESIGN.md             # the agent-facing design contract (§7)
├── SKILL.md              # agent skill: how to compose with the system (§7)
├── specimen/             # acceptance pages (§9), not published to npm
└── test/                 # snapshot + determinism tests (§9)
```

**Exports:**

```jsonc
{
  ".":            "./dist/index.css",
  "./tokens":     "./tokens/tokens.json",
  "./tokens.css": "./dist/tokens.css",
  "./tailwind":   "./dist/tailwind.css",
  "./uno":        { "types": "./dist/uno.d.ts", "import": "./dist/uno.js" },
  "./design":     "./DESIGN.md",
  "./skill":      "./SKILL.md"
}
```

All custom properties are prefixed `--nhb-`. All plain-CSS utility classes are
prefixed `nhb-`. Cascade layer order, declared once at the top of every CSS artifact:
`@layer nhb.tokens, nhb.base, nhb.utilities, nhb.motion;`

## 4. Token core — curated value table

Source: NHB 1430.2 (January 1976), scan hosted at nasa.gov
(`nasa_graphics_manual_nhb_1430-2_jan_1976.pdf`). Page refs are the manual's own
section-page numbers. Scan swatches were pixel-sampled from a white-balanced render
(paper = `#FFFFFF`) during spec authoring; PMS 185's digital match is the industry
value. **These numbers are final — implement, don't re-derive.**

### 4.1 Color — source tier

| Token | Value | Provenance |
|---|---|---|
| `color.red` (NASA Red) | `#E4002B` = `oklch(0.579 0.234 23.9)` | Manual p.1.3–1.5: PMS 185; 4-color process "solid red plus solid yellow" (100M+100Y). Digital value = Pantone 185 C match. Scan swatch p.1.5 sampled `#CA243B` (aged ink) — recorded in provenance, not used as value |
| `color.gray` (NASA Warm Gray) | `#7C796C` = `oklch(0.575 0.020 96.3)` | Manual p.1.5 swatch, pixel-sampled from white-balanced scan; no PMS number given in manual — provenance confidence: `scan-sampled` |
| `color.black` | `#000000` | Manual, one-color reproduction standard |
| `color.white` | `#FFFFFF` | Manual, reversed reproduction standard |

### 4.2 Color — derived tier

- **Warm-gray ramp** `color.gray.1 … gray.10`: generated by the pipeline in OKLCH,
  holding the source gray's hue (96.3) and chroma (clamped ≤ 0.02), lightness stepped
  linearly from 0.98 (gray.1) to 0.18 (gray.10). Source gray lands nearest gray.6.
  Formula lives in `build.ts`; values appear only in generated artifacts.
- **Red is not ramped.** The manual treats NASA Red as a single active accent
  ("should not be used with other bright saturated colors", p.1.3). One derived
  variant only: `color.red.tint` = red at 8% over white via `color-mix`, for focus
  rings/selection. No red-100…900 scale — enforcement by construction.
- **Semantic aliases** (custom properties referencing the above): `--nhb-surface`
  (white), `--nhb-ink` (black), `--nhb-ink-muted` (gray.8), `--nhb-line` (gray.3),
  `--nhb-accent` (red).

### 4.3 Color usage rules (encoded in DESIGN.md, enforced where possible)

From manual p.1.3–1.4, 5.2:

1. Red only on white or very light neutral backgrounds; never on medium-value or
   dark backgrounds.
2. On black/very dark grounds, foreground identity elements are white — never red.
3. On a red ground, content is white only.
4. Pale/pastel colors are discouraged everywhere (p.5.2) — hence no pastel tokens
   exist.
5. Middle-value warm gray is the designated second color / duotone color.

### 4.4 Typography

| Token | Value | Provenance |
|---|---|---|
| `font.sans` | `"Helvetica Neue", Helvetica, Arial, ui-sans-serif, sans-serif` | Manual p.5.3: "Helvetica is the most important family… fundamental elements of identification." Zero bytes shipped (decision 5) |
| `font.sans.alt` | `Futura, "Century Gothic", ui-sans-serif, sans-serif` | Manual p.5.4: Futura approved for catalog/brochure use |
| `font.serif` | `Garamond, "EB Garamond", Georgia, serif` | Manual p.5.5: Garamond for high-quality/permanent publications |
| `font.serif.news` | `"Times New Roman", Times, serif` | Manual p.5.6: Times Roman for news-oriented publications |
| `weight.light` / `.regular` / `.medium` / `.bold` | 300 / 400 / 500 / 700 | Manual: Helvetica Light + Medium are the identity pair (p.1.2, 5.2); Bold as heading alternative (p.5.3) |

Derived type scale (fluid, `clamp()` between 360px and 1280px viewports), stepped on
the manual's own 10 pt text / 14 pt heading relationship (ratio 1.4, p.5.3 setting
notes), base 1rem:

`text.caption` 0.75rem · `text.body` 1rem · `text.lead` 1.25rem ·
`text.heading` 1.4rem · `text.title` 1.96rem · `text.display` 2.74rem
(each size token pairs with a line-height token; see rules below).

Typographic rules (from p.5.2–5.6), encoded as base styles + utility absences:

- Flush left, ragged right. **No `text-justify` utility exists**; base sets
  `text-align: left`. Enforcement by construction.
- Headings upper-and-lower case (never all-caps): **no `uppercase` utility exists.**
- Body pairs Light/Regular text with Medium headings. Futura text takes Futura
  Demibold headings — never Helvetica headings over Futura text (p.5.4). Rule
  encoded in DESIGN.md.
- Leading: manual minimum is size + 1 pt (1.1) — used for `display`/`title`;
  derived tier documents the deliberate deviation to 1.5 for `body` (screen
  readability / WCAG); `heading` at 1.25.

### 4.5 Space & grid

The manual's grids are modular column understructures that "determine all margins,
gutters, folio placement" (p.5.14). Web translation:

- `space.unit` = `0.25rem`; scale `space.1…space.16` = unit × {1,2,3,4,5,6,8,10,12,
  14,16,20,24,32,40,48}. Derived tier (the manual specifies picas per format, not a
  universal module; the 0.25rem module is our web equivalent — documented as such).
- `grid.gutter` = `space.6` (1.5rem); `grid.margin` = `space.8` (2rem);
  `measure` = `65ch` max line length token.
- Utilities: `nhb-grid-1…4` (1–4 column grids per p.5.16–5.20), `nhb-measure`,
  container defaults. Portrait-first: the manual prefers vertical formats (p.5.2) —
  DESIGN.md guidance, not enforcement.

## 5. Adapters

**Plain CSS (canonical).** `dist/index.css` = layer declaration + tokens + base +
utilities + motion. `dist/tokens.css` = tokens layer alone. Base layer styles raw
elements (body → `font.sans`/`text.body`/ink-on-surface, headings → Medium weight
with correct sizes, links → ink with red underline accent) so **unstyled semantic
HTML is already on-system** — beautiful by default.

**Tailwind v4.** `dist/tailwind.css` is a single `@theme { … }` block mapping tokens
to Tailwind namespaces (`--color-red: …`, `--font-sans: …`, `--text-body: …`,
`--spacing-*`, `--ease-*`, `--animate-*`). Consumers: `@import "tailwindcss";
@import "nhb1430/tailwind";`. No JS plugin.

**UnoCSS.** `src/uno.ts` exports `presetNhb1430()`: theme populated from
`dist/theme.json`; shortcuts/rules re-exposing the experience layer (§6) under the
same names as the plain-CSS classes (unprefixed inside the preset, e.g. `motion-rise`);
preflight injecting the tokens layer. Typed, no `any`.

Adapter parity rule: every experience-layer primitive exists in all three adapters
with the same name and identical rendered CSS. A snapshot test asserts this (§9).

## 6. Experience layer

**The invariant (MUST, enforced by construction):** no shipped utility ever animates
or transitions a layout property. Animatable set: `transform`, `opacity`, `filter`,
`clip-path` — nothing else, ever. There are no `transition: all` utilities.

**Tier policy:** *core* works on Baseline 2023 (≈ Safari 16.4+); *enhanced* is
wrapped in `@supports` and degrades to instant/static — never broken. Every primitive
is tier-tagged in DESIGN.md.

### 6.1 Motion (core)

- Duration tokens: `motion.duration.{fast,base,slow,slower}` = 120 / 200 / 320 /
  480 ms. Every duration is expressed as
  `calc(<value> * var(--nhb-motion-scale, 1))`.
- Global reduced-motion collapse:
  `@media (prefers-reduced-motion: reduce) { :root { --nhb-motion-scale: 0.01; } }`
  — every animation/transition built from tokens becomes imperceptible. Free
  accessibility for all downstream code.
- Easing tokens: `motion.ease.out` `cubic-bezier(0.2, 0, 0, 1)`, `motion.ease.in-out`
  `cubic-bezier(0.45, 0, 0.15, 1)`, `motion.ease.exit` `cubic-bezier(0.4, 0, 1, 1)`.
  Registered via `@property` where typing matters (enhanced; falls back silently).
- Enter/exit utilities (`nhb-enter-fade`, `nhb-enter-rise`, `nhb-enter-scale`,
  `nhb-exit-*`): keyframes over opacity/transform only, parameterized by
  `--nhb-enter-distance` (default `space.3`).
- `nhb-transition`: transitions `transform, opacity` only, token duration/easing.

### 6.2 Scroll

- Core: `nhb-snap-x/y` + `nhb-snap-start/center` (scroll-snap),
  `nhb-overscroll-contain`, `nhb-scroll-smooth` (respects motion scale).
- Enhanced (`@supports (animation-timeline: view())`): `nhb-reveal`,
  `nhb-reveal-rise` — scroll-driven entrance via `animation-timeline: view()`,
  `animation-range: entry 0% entry 60%`. Degrades to visible-immediately.

### 6.3 Native / PWA feel (core)

- `nhb-safe-t/r/b/l/x/y`: padding from `env(safe-area-inset-*)` (combines with
  existing padding via `max()`).
- `nhb-touch`: `touch-action: manipulation; -webkit-tap-highlight-color: transparent;
  user-select: none;`
- `nhb-standalone:` variant (plain CSS: `@media (display-mode: standalone)` block;
  preset: variant) for install-state-specific styles.
- `nhb-momentum`: `overscroll-behavior: contain` + `-webkit-overflow-scrolling: touch`.
- Enhanced: `nhb-vt` — assigns `view-transition-name` from `--nhb-vt-name` for
  same-document view transitions. Inert where unsupported.

## 7. Agent contract

Three shipped artifacts; the package README points agents at them.

**`tokens/tokens.json`** — W3C design-tokens format. Every token carries
`$extensions.nhb`: `{ tier: "source" | "derived", provenance: "<manual page ref or
formula>", confidence?: "scan-sampled" }`.

**`DESIGN.md`** — the design contract, structured for retrieval: (1) the system in
one page; (2) color usage table (§4.3) as MUST/NEVER rules; (3) typography pairing
rules; (4) grid & layout guidance; (5) motion invariants and tier table; (6)
"off-system smells" — a checklist of things that indicate a violation (justified
text, all-caps headings, red-on-dark, pastel surfaces, animated `height`/`top`,
red used decoratively at scale). Written so it can double as a repo's root design
reference per the owner's DESIGN.md convention.

**`SKILL.md`** — a Claude-format skill (frontmatter `name`, `description` with
triggers) teaching composition: which tokens/utilities to reach for per intent,
the three adapter recipes, and the rule-check list to run before finishing UI work.

## 8. Pipeline

`src/build.ts`, run by `pnpm build` via `tsx`. Zero dependencies (Node built-ins
only). Responsibilities:

1. Parse + validate `tokens/tokens.json` (fail loud on unknown `$type`, missing
   provenance, or a derived token missing its formula note).
2. Generate the derived tier (gray ramp OKLCH math, fluid type `clamp()` math) —
   pure functions, unit-tested.
3. Emit `dist/tokens.css`, `dist/index.css` (concatenating hand-authored layer
   sources with the generated tokens layer), `dist/tailwind.css`, `dist/theme.json`.
4. Deterministic: identical input → byte-identical output (stable key ordering, no
   timestamps). Compile `src/uno.ts` → `dist/uno.js` + `.d.ts` via `tsc`.

Target ≈150 LOC excluding token data. If it wants to exceed ~250, stop and decompose
rather than growing a framework.

## 9. Verification gates — definition of done

All gates are terminal-verifiable; all must pass before handoff.

1. **Static:** `pnpm check` = `oxlint` (correctness/suspicious/perf = error) +
   `tsc --noEmit` strict — both zero. `.oxlintrc.json` per the owner's global config.
2. **Determinism + snapshots:** `pnpm test` (`node --test`): (a) build twice,
   assert byte-identical `dist/`; (b) each artifact matches committed snapshot;
   (c) derived-math unit tests (gray.1 = oklch L 0.98 …); (d) adapter parity — the
   experience-layer CSS emitted by the UnoCSS preset equals the plain-CSS
   declarations; (e) guard test greps `dist/` for forbidden animated properties
   (`transition.*(width|height|top|left|margin|padding)`) and for the non-existence
   of `text-align: justify` and `text-transform: uppercase`.
3. **Specimen:** `specimen/index.html` (+ one per-page file per layout) reproduces,
   using ONLY `nhb-` classes and semantic HTML: (a) the p.1.4 color-usage sheet
   (identity blocks on white/black/red grounds, placeholder wordmark); (b) a p.5.8-
   style publication cover; (c) a p.5.16 two-column interior grid with hanging
   headline and bottom captions; plus (d) an experience page exercising every motion/
   scroll/native primitive. `pnpm specimen` runs Playwright (chromium + webkit):
   screenshots match committed baselines, zero console errors, and the motion page
   passes with `prefers-reduced-motion: reduce` emulated (no animation longer than
   5ms). Screenshots are committed so the owner can eyeball fidelity against the
   manual pages.
4. **Package:** `npm pack --dry-run` includes exactly the intended files; all
   subpath exports resolve (`node -e` smoke test per export).

## 10. Implementation order

Each step lands independently and green (build + relevant tests) before the next.

1. Scaffold: package.json (pnpm), strict tsconfig, oxlint, `node --test` wiring,
   empty layer files, CI-less local `check` script.
2. `tokens/tokens.json` (source tier, table §4 verbatim) + `build.ts` parsing/
   emission + determinism test.
3. Derived tier math (gray ramp, fluid type) + unit tests + snapshots.
4. `base.css` + `utilities.css` (grid, type, color, measure) + snapshot + guard tests.
5. `motion.css` — experience layer core tier, then enhanced tier + guard tests.
6. Adapters: `tailwind.css` emission; `uno.ts` preset + parity test.
7. `DESIGN.md` + `SKILL.md` + README (with non-affiliation disclaimer + MIT license,
   noting the manual itself is a public-domain US-government work and that no NASA
   insignia are included).
8. Specimen pages + Playwright baselines. Final: all gates (§9) green, `npm pack`
   audit.

## 11. References

- Manual PDF: https://www.nasa.gov/wp-content/uploads/2015/01/nasa_graphics_manual_nhb_1430-2_jan_1976.pdf
- Value extraction performed 2026-07-11 from the scan (pages 1.1–1.7, 5.1–5.6,
  5.11–5.16); swatch sampling method documented in §4.
- W3C Design Tokens Community Group format: https://design-tokens.github.io/community-group/format/
- Reissue (secondary reference only): https://standardsmanual.com/products/nasa-graphics-standards-manual
