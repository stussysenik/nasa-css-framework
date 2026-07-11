import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { expect, test } from "@playwright/test";

const DIR = import.meta.dirname;
const PAGES = ["index", "cover", "interior", "experience"] as const;

function pageUrl(name: string): string {
  return pathToFileURL(join(DIR, `${name}.html`)).href;
}

for (const name of PAGES) {
  test(`${name} reproduces its manual layout with no console errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto(pageUrl(name), { waitUntil: "load" });
    await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
    expect(errors, `console errors on ${name}: ${errors.join(" | ")}`).toEqual([]);
  });
}

test.describe("prefers-reduced-motion", () => {
  test("no animation runs longer than 5ms; scroll-driven reveals are disabled", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(pageUrl("experience"), { waitUntil: "load" });

    const ids = ["enter-fade", "enter-rise", "enter-scale", "exit-fade", "exit-rise", "exit-scale"];
    const durations = await page.evaluate((elementIds) => {
      const toMs = (v: string): number => (v.trim().endsWith("ms") ? parseFloat(v) : parseFloat(v) * 1000);
      return elementIds.map((id) => {
        const el = document.getElementById(id);
        return { id, ms: el ? toMs(getComputedStyle(el).animationDuration) : -1 };
      });
    }, ids);

    for (const { id, ms } of durations) {
      expect(ms, `${id} animation-duration = ${ms}ms`).toBeGreaterThanOrEqual(0);
      expect(ms, `${id} animation-duration = ${ms}ms`).toBeLessThanOrEqual(5);
    }

    const revealName = await page.evaluate(() => {
      const el = document.getElementById("reveal");
      return el ? getComputedStyle(el).animationName : "missing";
    });
    expect(revealName).toBe("none");
  });
});
