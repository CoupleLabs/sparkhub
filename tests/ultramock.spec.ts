import { expect, test } from "@playwright/test";

const detail = "/curations/ultramock";
const prefix = process.env.SPARKHUB_TEST_PREFIX || "";

for (const width of [390, 1280]) {
  test(`Ultramock keeps source limits and undated display and catalog state at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(prefix + "/catalog?q=Ultramock&daily=product&view=compact#daily-curations");
    const card = page.locator("#daily-curations").getByRole("heading", { name: /^Ultramock：/ });
    await expect(card).toBeVisible();
    await card.getByRole("link").click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ultramock");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://couplelabs.github.io/sparkhub" + detail);
    await expect(page.locator("article")).toContainText("不负责生成产品界面");
    await expect(page.locator("article")).toContainText("未测试编辑器、导出或 MCP");
    await expect(page.getByRole("link", { name: /Ultramock 官方/ })).toHaveAttribute("href", "https://www.ultramock.io/ai-info");
    await expect(page.locator("time")).toHaveCount(0);
    const bookmark = page.getByRole("button", { name: /^收藏 Ultramock/ });
    await bookmark.click();
    await page.reload();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: test.info().outputPath(`ultramock-${width}.png`), fullPage: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.getByRole("link", { name: /返回每日漫游/ }).click();
    await expect(page).toHaveURL(url => url.searchParams.get("q") === "Ultramock" && url.searchParams.get("daily") === "product" && url.hash === "#daily-curations");
    await expect(card).toBeVisible();
  });
}
