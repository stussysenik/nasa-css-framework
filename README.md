# nasa-css-framework

The 1976 NASA graphics manual expressed as tokens, adapters and enforced rules.

**Reviewed 2026-11-27** · 2026-07-11 → 2026-07-11 · 1 commit

- **What it is** — `nhb1430` package: W3C token core, CSS/Tailwind/UnoCSS adapters, motion layer
- **Focus** — Design systems whose rules are documented but still break in everyday markup
- **Learning outcome** — Style raw semantic HTML on-system, then swap engines without changing the contract
- **Innovation** — Rules hold by omission: no justify utility, no uppercase utility, one red accent, motion limited to compositor properties
- **Build** — one-day build, 1 commit

## Screenshots / evidence

![Specimen index in Chromium](specimen/specimen.spec.ts-snapshots/index-chromium-darwin.png)
Committed Playwright snapshot from the package's own visual test

## Run

```sh
npm i nhb1430
pnpm add nhb1430
```
```js
import "nhb1430";
```
```css
@import "nhb1430/tailwind";
```
```ts
import { presetNhb1430 } from "nhb1430/uno";
export default { presets: [presetNhb1430()] };
```

## Details

`tokens/tokens.json` is the source of truth; plain CSS is canonical. Motion collapses under `prefers-reduced-motion`. No NASA marks ship in the package.
