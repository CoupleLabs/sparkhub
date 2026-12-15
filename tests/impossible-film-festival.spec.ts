import { expect, test } from "@playwright/test";

const edition = "/hackathons/impossible-film-festival-2026";

for (const width of [1280, 390]) {
  test(`I’Mpossible Film Festival preserves category awards and search at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("./");
    await page.locator("#hackathons").getByRole("link", { name: /I’Mpossible Film Festival/ }).click();
    await expect(page).toHaveURL(new RegExp(edition + "/feed$"));
    await expect(page.getByText(/结果公布 2026-12-12/)).toBeVisible();
    await expect(page.getByRole("status", { name: "显示 3 / 收录 3 件" })).toBeVisible();
    await expect(page.getByText("AI 纪录片重构奖", { exact: true })).toBeVisible();
    await expect(page.getByText(/总评第/)).toHaveCount(0);
    const awards = page.getByRole("checkbox", { name: "仅看已核实获奖" });
    await awards.check();
    const search = page.getByRole("searchbox", { name: "搜索本届作品" });
    await search.fill("循环结构");
    await expect(page.getByRole("status", { name: "显示 1 / 收录 3 件" })).toBeVisible();
    const title = "The Loop";
    await page.getByRole("link", { name: title, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(page.getByRole("link", { name: /查看原项目/ })).toHaveAttribute("href", "https://impossiblefilmfest.com/2026/showcase/the-loop/");
    const bookmark = page.getByRole("button", { name: `收藏 ${title}` });
    await bookmark.click();
    await page.reload();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(search).toHaveValue("循环结构");
    await expect(awards).toBeChecked();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  });
}
