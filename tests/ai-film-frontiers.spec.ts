import { expect, test } from "@playwright/test";

const edition = "/hackathons/ai-film-frontiers-2026";
const prefix = process.env.SPARKHUB_TEST_PREFIX || "";
for (const width of [1280, 390]) {
  test(`AI Film Frontiers keeps the category award and source at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto(prefix + "/");
    await page.locator("#hackathons").getByRole("link", { name: /AI Film Frontiers 2026/ }).click();
    await expect(page).toHaveURL(new RegExp(edition + "/feed$"));
    const query = page.getByRole("searchbox");
    await query.fill("交互叙事");
    await expect(page.getByText("最佳技术创新奖", { exact: true })).toBeVisible();
    await page.getByRole("link", { name: "BUT", exact: true }).click();
    await expect(page).toHaveURL(new RegExp(edition + "/projects/but"));
    await expect(page.getByRole("heading", { level: 1, name: "BUT" })).toBeVisible();
    await expect(page.getByText(/尚未核实完整影片播放/)).toBeVisible();
    await expect(page.getByRole("link", { name: /查看原项目/ })).toHaveAttribute("href", "https://hhhsq888-alt.github.io/Houshiqin.github.io/");
    await page.screenshot({ path: test.info().outputPath(`but-${width}.png`), fullPage: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(query).toHaveValue("交互叙事");
  });
}
