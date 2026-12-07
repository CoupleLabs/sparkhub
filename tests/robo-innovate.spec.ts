import { expect, test } from "@playwright/test";

const edition = "/hackathons/robo-innovate-2026";
for (const width of [1280, 390]) {
  test(`robo.innovate verifies awards and returns to search at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("./");
    await page.locator("#hackathons").getByRole("link", { name: /robo\.innovate Hackathon 2026/ }).click();
    await expect(page).toHaveURL(new RegExp(edition + "/feed$"));
    await expect(page.getByRole("status", { name: "显示 4 / 收录 4 件" })).toBeVisible();
    const awards = page.getByRole("checkbox", { name: "仅看已核实获奖" });
    await awards.check();
    await expect(page.getByRole("status", { name: "显示 3 / 收录 4 件" })).toBeVisible();
    await expect(page.getByRole("link", { name: /KalmanKrew/ })).toHaveCount(0);
    await awards.uncheck();
    const search = page.getByRole("searchbox", { name: "搜索本届作品" });
    await search.fill("KalmanKrew");
    await expect(page.getByRole("status", { name: "显示 1 / 收录 4 件" })).toBeVisible();
    await page.getByRole("link", { name: /KalmanKrew/ }).click();
    await expect(page).toHaveURL(new RegExp(edition + "/projects/kalmankrew-brick-sorting"));
    await expect(page.getByRole("link", { name: /查看原项目/ })).toHaveAttribute("href", "https://lshivarudra.github.io/project/brickpalletizing/");
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(search).toHaveValue("KalmanKrew");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  });
}
