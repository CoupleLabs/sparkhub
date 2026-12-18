import { expect, test } from "@playwright/test";

for (const width of [1280, 390]) {
  test(`Seoul festival nominations stay distinct from awards at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("./");
    await page.locator("#hackathons").getByRole("link", { name: /SVAIFF KOREA 2026/ }).click();
    await expect(page).toHaveURL(/svaiff-korea-2026\/feed$/);
    await expect(page.getByText(/2026-12-17/).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /49 件候选作品/ })).toHaveAttribute("href", "https://korea.svaiff.com/nominees");
    await expect(page.getByRole("checkbox", { name: "仅看已核实获奖" })).toHaveCount(0);
    const search = page.getByRole("searchbox", { name: "搜索本届作品" });
    await search.fill("无对白");
    await expect(page.getByRole("status", { name: "显示 1 / 收录 2 件" })).toBeVisible();
    const title = "Flown（鸡飞蛋打）";
    await page.getByRole("link", { name: title, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(page.getByRole("link", { name: /查看原项目/ })).toHaveAttribute("href", "https://ai-arts.org/galleries/ai-arts/flown");
    const bookmark = page.getByRole("button", { name: `收藏 ${title}` });
    await bookmark.click();
    await page.reload();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(search).toHaveValue("无对白");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  });
}
