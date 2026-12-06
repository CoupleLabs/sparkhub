import { expect, test } from "@playwright/test";

const detail = "/curations/d20-bench";
const prefix = process.env.SPARKHUB_TEST_PREFIX || "";

for (const width of [390, 1280]) {
  test(`D20 Bench keeps editorial limits and catalog state at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(prefix + "/catalog?q=D20&daily=product&view=compact#daily-curations");
    const card = page.locator("#daily-curations").getByRole("heading", { name: /^D20 Bench：/ });
    await expect(card).toBeVisible();
    await card.getByRole("link").click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("D20 Bench");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://couplelabs.github.io/sparkhub" + detail);
    await expect(page.locator("article")).toContainText("不是通用模型排行");
    await expect(page.locator("article")).toContainText("本站未重跑评测");
    await expect(page.getByRole("link", { name: /作者的方法说明/ })).toHaveAttribute("href", "https://d20bench.com/method");
    await expect(page.locator("time")).toHaveCount(0);
    const bookmark = page.getByRole("button", { name: /^收藏 D20 Bench/ });
    await bookmark.click();
    await page.reload();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: test.info().outputPath(`d20-bench-${width}.png`), fullPage: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.getByRole("link", { name: /返回每日漫游/ }).click();
    await expect(page).toHaveURL(url => url.searchParams.get("q") === "D20" && url.searchParams.get("daily") === "product" && url.hash === "#daily-curations");
    await expect(card).toBeVisible();
  });
}
