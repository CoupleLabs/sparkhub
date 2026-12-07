import { expect, test } from "@playwright/test";

const edition = "/hackathons/generathon-4-2026";

for (const width of [1280, 390]) {
  test(`Generathon #4 groups jury ranks and restores search on return at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("./");
    await page.locator("#hackathons").getByRole("link", { name: /Generathon #4/ }).click();
    await expect(page).toHaveURL(new RegExp(edition + "/feed$"));
    const count = (n: number) => page.getByRole("status", { name: `显示 ${n} / 收录 6 件` });
    await expect(count(6)).toBeVisible();
    await expect(page.getByText("Fiction IRL赛道 · 评审第一名", { exact: true })).toBeVisible();
    await expect(page.getByText("Honda 广告赛道 · 评审第一名", { exact: true })).toBeVisible();
    await expect(page.locator('a[href="https://generathon.tech/projects?edition=generathon-4"]').first()).toBeVisible();

    const awards = page.getByRole("checkbox", { name: "仅看已核实获奖" });
    await awards.check();
    await expect(count(6)).toBeVisible();
    const search = page.getByRole("searchbox", { name: "搜索本届作品" });
    await search.fill("Minecraft");
    await expect(count(1)).toBeVisible();
    await page.getByRole("link", { name: "Minecarft World", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Minecarft World" })).toBeVisible();
    await expect(page.getByRole("link", { name: /查看原项目/ })).toHaveAttribute("href", "https://generathon.tech/projects/9e3bc488-8671-4bdb-bd3b-f74eec034d15");
    await expect(page.getByRole("heading", { name: /策展手记|类似作品/ }).first()).toBeVisible();
    const bookmark = page.getByRole("button", { name: "收藏 Minecarft World" });
    await bookmark.click();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(search).toHaveValue("Minecraft");
    await expect(awards).toBeChecked();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  });
}
