import { expect, test } from "@playwright/test";

const prefix = process.env.SPARKHUB_TEST_PREFIX || "";
const path = "/curations/excalideo-ai-edit-history";

for (const width of [390, 1280]) {
  test(`Excalideo opens and preserves search, filter and bookmark at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(prefix + "/catalog?q=Excalideo&daily=product&view=compact#daily-curations");
    const heading = page.locator("#daily-curations").getByRole("heading", { name: /^Excalideo：/ });
    await heading.getByRole("link").click();
    await expect(page).toHaveURL(url => url.pathname === prefix + path && url.searchParams.has("from"));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Excalideo");
    await expect(page.locator("article")).toContainText("尚未实测");
    await expect(page.locator("article time")).toHaveCount(0);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://couplelabs.github.io/sparkhub" + path);
    await expect(page.getByRole("link", { name: /版本历史与工程文件/ })).toHaveAttribute("href", "https://excalideo.com/changelog");
    const bookmark = page.getByRole("button", { name: /^收藏 Excalideo/ });
    await bookmark.click();
    await page.reload();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    if (process.env.SPARKHUB_SCREENSHOTS) await page.screenshot({ path: `${process.env.SPARKHUB_SCREENSHOTS}/excalideo-${width}.png`, fullPage: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.getByRole("link", { name: /返回每日漫游/ }).click();
    await expect(page).toHaveURL(/q=Excalideo&view=compact&daily=product#daily-curations$/);
    await expect(heading).toBeVisible();
  });
}
