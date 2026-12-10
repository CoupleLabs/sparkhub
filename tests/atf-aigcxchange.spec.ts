import { expect, test } from "@playwright/test";

const edition = "/hackathons/atf-aigcxchange-2026";

for (const width of [1280, 390]) {
  test(`AIGCXCHANGE keeps special awards separate and restores search at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("./");
    await page.locator("#hackathons").getByRole("link", { name: /AIGCXCHANGE/ }).click();
    await expect(page).toHaveURL(new RegExp(edition + "/feed$"));
    await expect(page.getByRole("status", { name: "显示 7 / 收录 7 件" })).toBeVisible();
    await expect(page.getByText("总评第一名 · 最佳故事奖", { exact: true })).toBeVisible();
    await expect(page.getByText("最佳真人素材运用奖", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: /查看主办方获奖名单（非正片）/ })).toBeVisible();
    const awards = page.getByRole("checkbox", { name: "仅看已核实获奖" });
    await awards.check();
    const search = page.getByRole("searchbox", { name: "搜索本届作品" });
    await search.fill("真人素材");
    await expect(page.getByRole("status", { name: "显示 1 / 收录 7 件" })).toBeVisible();
    await page.getByRole("link", { name: "API", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "API" })).toBeVisible();
    await expect(page.getByText(/未核到可播放正片/).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /查看主办方获奖名单（非正片）/ })).toHaveAttribute("href", /globenewswire\.com.*hackathon-finals/);
    const bookmark = page.getByRole("button", { name: "收藏 API" });
    await bookmark.click();
    await page.reload();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(search).toHaveValue("真人素材");
    await expect(awards).toBeChecked();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  });
}
