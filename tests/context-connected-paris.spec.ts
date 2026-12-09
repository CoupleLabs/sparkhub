import { expect, test } from "@playwright/test";

const edition = "/hackathons/context-connected-paris-2026";
for (const width of [1280, 390]) {
  test(`Context, Connected verifies awards and returns to search at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("./");
    await page.locator("#hackathons").getByRole("link", { name: /Context, Connected 巴黎黑客松/ }).click();
    await expect(page).toHaveURL(new RegExp(edition + "/feed$"));
    await expect(page.getByRole("status", { name: "显示 3 / 收录 3 件" })).toBeVisible();
    const awards = page.getByRole("checkbox", { name: "仅看已核实获奖" });
    await awards.check();
    await expect(page.getByRole("status", { name: "显示 3 / 收录 3 件" })).toBeVisible();
    await awards.uncheck();
    const search = page.getByRole("searchbox", { name: "搜索本届作品" });
    await search.fill("Same Plant");
    await expect(page.getByRole("status", { name: "显示 1 / 收录 3 件" })).toBeVisible();
    await page.getByRole("link", { name: /Same Plant/ }).click();
    await expect(page).toHaveURL(new RegExp(edition + "/projects/same-plant"));
    await expect(page.getByRole("link", { name: /查看原项目/ })).toHaveAttribute("href", "https://paris.aitinkerers.org/hackathons/h_3YfYCl3Yg8o/entries/ht_aKliGRNe3wE");
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(search).toHaveValue("Same Plant");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  });
}
