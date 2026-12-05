import { expect, test } from "@playwright/test";

const prefix = process.env.SPARKHUB_TEST_PREFIX || "";
const path = "/products/offlaneai-bg-refine";

for (const width of [390, 1280]) {
  test(`OfflaneAI can be found, read and saved at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const catalog = prefix + "/catalog?q=OfflaneAI&daily=product#daily-curations";
    await page.goto(catalog);
    await page.locator("#daily-curations").getByRole("heading", { name: /^OfflaneAI：/ }).getByRole("link").click();
    await expect(page).toHaveURL(prefix + path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("OfflaneAI");
    const article = page.locator("article");
    await expect(article).toContainText("2048 像素");
    await expect(article).toContainText("本站未实测");
    await expect(article.locator("time")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /查看抠图工具与规格/ })).toHaveAttribute("href", "https://offlaneai.com/remove-background/");
    await expect(page.getByRole("link", { name: /查看发布讨论/ })).toHaveAttribute("href", "https://news.ycombinator.com/item?id=50766754");
    const bookmark = page.getByRole("button", { name: "收藏 OfflaneAI", exact: true });
    await bookmark.click();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.goBack();
    await expect(page).toHaveURL(catalog);
    await expect(page.locator("#daily-curations").getByRole("heading", { name: /^OfflaneAI：/ })).toBeVisible();
    await page.goto(prefix + "/topics/image-workflows");
    await expect(page.getByRole("link", { name: "OfflaneAI", exact: true })).toHaveAttribute("href", prefix + path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}
