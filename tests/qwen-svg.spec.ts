import { expect, test } from "@playwright/test";

const prefix = process.env.SPARKHUB_TEST_PREFIX || "";

for (const width of [390, 1280]) {
  test(`Qwen-SVG search, detail, bookmark, and return at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(prefix + "/catalog?q=Qwen-SVG&daily=website&view=compact#daily-curations");
    const headline = page.locator("#daily-curations").getByRole("heading", { name: /^Qwen-SVG：/ });
    await headline.getByRole("link").click();
    await expect(page).toHaveURL(new RegExp(prefix + "/curations/qwen-svg-editable-motion"));
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Qwen-SVG");
    await expect(page.locator("article")).toContainText("未在该仓库看到推理代码或模型权重");
    await expect(page.locator("article time")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Qwen 官方茶杯样例/ })).toHaveAttribute("href", "https://github.com/QwenLM/Qwen-SVG#one-code-file-for-visuals-text-and-sound");
    const bookmark = page.getByRole("button", { name: /^收藏 Qwen-SVG/ });
    await bookmark.click();
    await page.reload();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    if (process.env.SPARKHUB_CAPTURE_DIR) {
      await page.screenshot({ path: `${process.env.SPARKHUB_CAPTURE_DIR}/qwen-svg-${width}.png`, fullPage: true });
    }
    await page.getByRole("link", { name: /返回每日漫游/ }).click();
    await expect(headline).toBeVisible();
    expect(new URL(page.url()).searchParams.get("q")).toBe("Qwen-SVG");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}
