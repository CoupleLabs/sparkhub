import { expect, test } from "@playwright/test";

const prefix = process.env.SPARKHUB_TEST_PREFIX || "";
const figma = prefix + "/hackathons/figma-make-a-thon-mar-2026/projects/";
const canvas = prefix + "/curations/siggraph-asia-2026-canvascomposer";

for (const width of [390, 1280]) {
  test(`cross-wing links retain a reason, detail and original in both directions at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(figma + "duet-booth");
    const reading = page.getByRole("region", { name: "延伸阅读" });
    const first = reading.getByRole("listitem").first();
    const original = first.getByRole("link", { name: /^原始材料/ });
    await expect(first).toContainText("异步拍照与人物图层摆位");
    await expect(original).toHaveAttribute("href", "https://guochengqian.github.io/talks/canvascomposer/");
    await expect(original).toHaveAccessibleDescription(/CanvasComposer/);
    await expect(first.getByRole("link", { name: /^CanvasComposer/ })).toHaveAttribute("href", canvas);
    await first.getByRole("link", { name: /^CanvasComposer/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("CanvasComposer");
    await page.reload();
    await expect(first.getByRole("link", { name: "Duet Booth", exact: true })).toHaveAttribute("href", figma + "duet-booth");
    await expect(original).toHaveAttribute("href", "https://duet-booth.figma.site/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);

    await page.goto(figma + "common-thread");
    await expect(first).toContainText("编辑推荐");
    await expect(original).toHaveAttribute("href", "https://excalidraw.com/");
    await reading.getByRole("link", { name: "Excalidraw" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Excalidraw");
    await expect(first.getByRole("link", { name: "Common Thread" })).toHaveAttribute("href", figma + "common-thread");
    await expect(original).toHaveAttribute("href", "https://volt-harp-38332355.figma.site/");
    await expect(reading.getByRole("listitem").nth(1)).toContainText("同一专题 · 脑暴与协作白板");
    await expect(page.locator('a[href$="/products/figjam-voting"]')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });

  test(`shared project state survives recommendations without self-links at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const vexo = prefix + "/hackathons/vexohacks-2026/projects/";
    await page.goto(vexo + "veil?q=Veil&award=1");
    const reading = page.getByRole("region", { name: "延伸阅读" });
    const tags = page.getByRole("region", { name: "按共同标签找类似作品" });
    await expect(reading.getByRole("link", { name: "GoCalma Redact" })).toHaveCount(1);
    await expect(tags.getByRole("link", { name: "GoCalma Redact" })).toHaveCount(0);
    await expect(reading.or(tags).locator('a[href*="/projects/veil"], a[href*="veil-vexohacks-prototype"], a[href*="veil-6nywez"]')).toHaveCount(0);
    const vocari = tags.getByRole("link", { name: "Vocari", exact: true });
    await expect(vocari).toHaveAttribute("href", vexo + "vocari?q=Veil&award=1");
    await vocari.click();
    await expect(page.getByRole("link", { name: /返回赛事作品/ })).toHaveAttribute("href", prefix + "/hackathons/vexohacks-2026/feed?q=Veil&award=1");

    await page.goto(prefix + "/hackathons/apple-design-awards-2026/projects/moonlitt");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Moonlitt");
    await expect(reading.or(tags)).toHaveCount(0);
  });
}
