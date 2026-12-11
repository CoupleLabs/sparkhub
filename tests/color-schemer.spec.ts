import { expect, test } from "@playwright/test";
const prefix = process.env.SPARKHUB_TEST_PREFIX || "";
const detail = "/curations/color-schemer-semantic-tokens";

for (const width of [390, 1280]) {
  test(`Color Schemer detail, collection and return at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(prefix + "/catalog?q=Color%20Schemer&daily=product&view=compact#daily-curations");
    const headline = page.locator("#daily-curations").getByRole("heading", { name: /^Color Schemer：/ });
    await headline.getByRole("link").click();
    await expect(page).toHaveURL(new RegExp(detail));
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Color Schemer");
    await expect(page.locator("article")).toContainText("未安装应用");
    await expect(page.locator("article time")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /官方桌面版与 token/ })).toHaveAttribute("href", "https://colorschemer.com/app#export");
    const bookmark = page.getByRole("button", { name: /^收藏 Color Schemer/ });
    await bookmark.click();
    await page.reload();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.screenshot({ path: "/tmp/spark-color-" + (prefix ? "pages-" : "root-") + width + ".png", fullPage: true });
    await page.getByRole("link", { name: /返回每日漫游/ }).click();
    await expect(headline).toBeVisible();
    expect(new URL(page.url()).searchParams.get("q")).toBe("Color Schemer");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}
