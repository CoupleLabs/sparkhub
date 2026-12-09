import { expect, test } from "@playwright/test";

const edition = "/hackathons/eos-melbourne-2026";
for (const width of [1280, 390]) {
  test(`EOS Homeward shows two awards on one entry at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("./");
    await page.locator("#hackathons").getByRole("link", { name: /EOS Festival 2026/ }).click();
    await expect(page).toHaveURL(new RegExp(edition + "/feed$"));
    const search = page.getByRole("searchbox", { name: "搜索本届作品" });
    await search.fill("Zero2V");
    await page.getByRole("checkbox", { name: "仅看已核实获奖" }).check();
    await expect(page.getByRole("status", { name: "显示 1 / 收录 1 件" })).toBeVisible();
    await page.getByRole("link", { name: /Homeward/ }).click();
    await expect(page).toHaveURL(new RegExp(edition + "/projects/homeward"));
    await expect(page.getByText("Golden Eos 最佳影片 · Selene 最佳爱情故事", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: /查看原项目/ })).toHaveAttribute("href", "https://eosfestival.com.au/ideas-on-ai-film");
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(search).toHaveValue("Zero2V");
    await expect(page.getByRole("checkbox", { name: "仅看已核实获奖" })).toBeChecked();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  });
}
