import { expect, test } from "@playwright/test";

const prefix = process.env.SPARKHUB_TEST_PREFIX || "";

for (const width of [390, 1280]) {
  test(`givemotion search, detail, bookmark, and return at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(prefix + "/catalog?q=givemotion&daily=website&view=compact#daily-curations");
    const headline = page.locator("#daily-curations").getByRole("heading", { name: /^givemotion：/ });
    await headline.getByRole("link").click();
    await expect(page).toHaveURL(new RegExp(prefix + "/curations/givemotion-render-parts"));
    await expect(page.getByRole("heading", { level: 1 })).toContainText("givemotion");
    await expect(page.locator("article")).toContainText("未实际渲染或测量提速");
    await expect(page.locator("article time")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /givemotion 官方文档/ })).toHaveAttribute("href", "https://github.com/givemotion/givemotion/blob/main/skills/givemotion/references/output.md#re-rendering-is-fast-the-parts-cache");
    const bookmark = page.getByRole("button", { name: /^收藏 givemotion/ });
    await bookmark.click();
    await page.reload();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    if (process.env.SPARKHUB_CAPTURE_DIR) {
      await page.screenshot({ path: `${process.env.SPARKHUB_CAPTURE_DIR}/givemotion-${width}.png`, fullPage: true });
    }
    await page.getByRole("link", { name: /返回每日漫游/ }).click();
    await expect(headline).toBeVisible();
    expect(new URL(page.url()).searchParams.get("q")).toBe("givemotion");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}
