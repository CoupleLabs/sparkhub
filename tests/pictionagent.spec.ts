import { expect, test } from "@playwright/test";

const edition = "/hackathons/physical-ai-paris-2026";
for (const width of [1280, 390]) {
  test(`Paris finalist is searchable but not an award winner at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("./");
    await page.locator("#hackathons").getByRole("link", { name: /Physical AI Builders Day/ }).click();
    await expect(page).toHaveURL(new RegExp(edition + "/feed$"));
    await expect(page.getByRole("status", { name: "显示 3 / 收录 3 件" })).toBeVisible();
    const awards = page.getByRole("checkbox", { name: "仅看已核实获奖" });
    await awards.check();
    await expect(page.getByRole("status", { name: "显示 2 / 收录 3 件" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Pictionagent/ })).toHaveCount(0);
    await awards.uncheck();
    const search = page.getByRole("searchbox", { name: "搜索本届作品" });
    await search.fill("Pictionagent");
    await expect(page.getByRole("status", { name: "显示 1 / 收录 3 件" })).toBeVisible();
    await page.getByRole("link", { name: /Pictionagent/ }).click();
    await expect(page).toHaveURL(new RegExp(edition + "/projects/pictionagent"));
    await expect(page.getByText(/决赛入围，未获奖/)).toBeVisible();
    await expect(page.getByRole("link", { name: /查看原项目/ })).toHaveAttribute("href", /funwithagents\/pictionagent\/blob.*commands\.py/);
    await expect(page.getByRole("link", { name: /打开原始演示/ })).toHaveAttribute("href", "https://www.youtube.com/watch?v=HfXcOAcX3bs");
    await expect(page.getByRole("link", { name: /核对官方奖项/ })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(search).toHaveValue("Pictionagent");
  });
}
