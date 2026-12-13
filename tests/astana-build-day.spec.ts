import { expect, test } from "@playwright/test";

const edition = "/hackathons/astana-claude-code-build-day-2026";
const results = "https://astanahub.com/en/article/astana-hub-obiavil-pobeditelei-pervogo-v-tsentralnoi-evrazii-khakatona-s-uchastiem-anthropic";

for (const width of [1280, 390]) {
  test(`Astana Build Day keeps track awards separate and restores filters at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("./");
    await page.locator("#hackathons").getByRole("link", { name: /Claude Code Build Day · 阿斯塔纳/ }).click();
    await expect(page).toHaveURL(new RegExp(edition + "/feed$"));
    await expect(page.locator("time[datetime='2026-12-02']")).toBeVisible();
    await expect(page.getByRole("status", { name: "显示 3 / 收录 3 件" })).toBeVisible();
    await expect(page.getByText("Best Overall Result；Everyday 赛道第 1", { exact: true })).toBeVisible();
    await expect(page.getByText("Delight 赛道第 1", { exact: true })).toBeVisible();
    await expect(page.getByText("Delight 赛道第 2", { exact: true })).toBeVisible();
    const awards = page.getByRole("checkbox", { name: "仅看已核实获奖" });
    await awards.check();
    const search = page.getByRole("searchbox", { name: "搜索本届作品" });
    await search.fill("交互图表");
    await expect(page.getByRole("status", { name: "显示 1 / 收录 3 件" })).toBeVisible();
    await page.getByRole("link", { name: "Thaw", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Thaw" })).toBeVisible();
    await expect(page.getByRole("link", { name: /查看主办方赛果及作品简介/ })).toHaveAttribute("href", results);
    await expect(page.getByRole("link", { name: /打开原始演示/ })).toHaveCount(0);
    const bookmark = page.getByRole("button", { name: "收藏 Thaw" });
    await bookmark.click();
    await page.reload();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await bookmark.click();
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(search).toHaveValue("交互图表");
    await expect(awards).toBeChecked();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    if (process.env.SPARKHUB_SCREENSHOTS) {
      await page.screenshot({ path: `${process.env.SPARKHUB_SCREENSHOTS}/astana-${width}.png`, fullPage: true });
    }
  });
}
