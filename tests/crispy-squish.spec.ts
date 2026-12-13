import { expect, test } from "@playwright/test";

const prefix = process.env.SPARKHUB_TEST_PREFIX || "";

for (const width of [390, 1280]) {
  test(`脆皮捏捏 search, detail, bookmark, and return at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(prefix + "/catalog?q=脆皮捏捏&daily=website&view=compact#daily-curations");
    const headline = page.locator("#daily-curations").getByRole("heading", { name: /^脆皮捏捏：/ });
    await headline.getByRole("link").click();
    await expect(page).toHaveURL(new RegExp(prefix + "/curations/crispy-squish-pressure-release"));
    await expect(page.getByRole("heading", { level: 1 })).toContainText("脆皮捏捏");
    await expect(page.locator("article")).toContainText("不是把玩具恢复成原样");
    await expect(page.locator("article time")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /royluo 原作/ })).toHaveAttribute("href", "https://luogao.github.io/crispy-squish/?toy=peach");
    const bookmark = page.getByRole("button", { name: /^收藏 脆皮捏捏/ });
    await bookmark.click();
    await page.reload();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    if (process.env.SPARKHUB_CAPTURE_DIR) {
      await page.screenshot({ path: `${process.env.SPARKHUB_CAPTURE_DIR}/脆皮捏捏-${width}.png`, fullPage: true });
    }
    await page.getByRole("link", { name: /返回每日漫游/ }).click();
    await expect(headline).toBeVisible();
    expect(new URL(page.url()).searchParams.get("q")).toBe("脆皮捏捏");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}
