import { expect, test } from "@playwright/test";

const edition = "/hackathons/generathon-3-2026";
for (const width of [1280, 390]) {
  test(`Generathon keeps track and audience awards separate at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("./");
    await page.locator("#hackathons").getByRole("link", { name: /Generathon #3/ }).click();
    await expect(page).toHaveURL(new RegExp(edition + "/feed$"));
    await expect(page.getByText("恐怖短片赛道 · 评审第一名", { exact: true })).toBeVisible();
    await expect(page.getByText("广告赛道 · 评审第一名；另获观众奖", { exact: true })).toBeVisible();
    await expect(page.locator("a[href='https://generathon.tech/projects?edition=generathon-3']").first()).toBeVisible();
    const query = page.getByRole("searchbox");
    await query.fill("球网");
    await expect(page.getByRole("link", { name: "Marianne", exact: true })).toHaveCount(0);
    await page.getByRole("link", { name: "HUNGRY - LACOSTE", exact: true }).click();
    await expect(page).toHaveURL(new RegExp(edition + "/projects/hungry-lacoste"));
    await expect(page.getByRole("heading", { level: 1, name: "HUNGRY - LACOSTE" })).toBeVisible();
    await expect(page.getByRole("link", { name: /查看原项目/ })).toHaveAttribute("href", "https://generathon.tech/projects/3b073034-6e1a-41b9-bfef-1db158e13eb2");
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(query).toHaveValue("球网");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  });
}
