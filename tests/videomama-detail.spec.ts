import { expect, test } from "@playwright/test";

const detail = "/curations/neurips-2026-videomama-plusplus";
const prefix = process.env.SPARKHUB_TEST_PREFIX || "";
const canonical = "https://couplelabs.github.io/sparkhub" + detail;
for (const width of [390, 1280]) {
  test(`VideoMaMa++ keeps source and search return at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(prefix + "/catalog?q=VideoMaMa&daily=event&view=compact#daily-curations");
    const card = page.locator("#daily-curations").getByRole("heading", { name: /^VideoMaMa\+\+：/ });
    await expect(card).toBeVisible();
    await card.getByRole("link").click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("VideoMaMa++");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
    await expect(page.locator("article")).toContainText("不是会议演讲日");
    await expect(page.locator("article")).toContainText("模型权重列为待发布");
    await expect(page.getByRole("link", { name: /作者项目页/ })).toHaveAttribute("href", "https://cvlab-kaist.github.io/VideoMaMa-PlusPlus/");
    await expect(page.locator("time")).toHaveCount(0);
    const bookmark = page.getByRole("button", { name: /^收藏 VideoMaMa/ });
    await bookmark.click();
    await page.reload();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: test.info().outputPath(`videomama-${width}.png`), fullPage: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.getByRole("link", { name: /返回每日漫游/ }).click();
    await expect(page).toHaveURL(url => url.searchParams.get("q") === "VideoMaMa" && url.searchParams.get("daily") === "event" && url.hash === "#daily-curations");
    await expect(card).toBeVisible();
  });
}
