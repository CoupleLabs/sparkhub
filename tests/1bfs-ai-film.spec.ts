import { expect, test } from "@playwright/test";

for (const width of [1280, 390]) {
  test(`Dubai film shortlist stay distinct from awards at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("./");
    await page.locator("#hackathons").getByRole("link", { name: /1BFS AI Film Award 2027/ }).click();
    await expect(page).toHaveURL(/1bfs-ai-film-award-2027\/feed$/);
    await expect(page.getByText(/入围公布 2026-12-15/).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /10 部入围短片/ })).toHaveAttribute("href", "https://aifilm.1billionsummit.com/");
    await expect(page.getByRole("checkbox", { name: "仅看已核实获奖" })).toHaveCount(0);
    const search = page.getByRole("searchbox", { name: "搜索本届作品" });
    await search.fill("历史隐喻");
    await expect(page.getByRole("status", { name: "显示 1 / 收录 2 件" })).toBeVisible();
    const title = "Outside The Gate";
    await page.getByRole("link", { name: title, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(page.getByRole("link", { name: /查看原项目/ })).toHaveAttribute("href", "https://www.youtube.com/watch?v=2Fv7ZxP8xZc");
    const bookmark = page.getByRole("button", { name: `收藏 ${title}` });
    await bookmark.click();
    await page.reload();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(search).toHaveValue("历史隐喻");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  });
}
