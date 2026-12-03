import { expect, test } from "@playwright/test";

for (const [label, viewport] of [["desktop", { width: 1280, height: 900 }], ["mobile", { width: 390, height: 844 }]] as const) {
  test(`Tipstat ranked designs retain explicit scope on ${label}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.locator("#hackathons").getByRole("link", { name: /Tipstat Memory Hack/ }).click();
    await expect(page).toHaveURL(/\/hackathons\/tipstat-memory-hack-2026\/feed$/);
    await expect(page.getByRole("heading", { level: 1, name: /Tipstat Memory Hack/ })).toBeVisible();
    await expect(page.getByText(/并非正式产品名/)).toBeVisible();
    const query = page.getByRole("searchbox");
    await query.fill("SQLite");
    await expect(page.getByRole("link", { name: /Avinash PR/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Chandan S Patil/ })).toHaveCount(0);
    await page.getByRole("link", { name: /Avinash PR/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: /SQLite/ })).toBeVisible();
    await expect(page.locator("a[href='https://tipstat.com/hackathon/memory-hack-2026/']").first()).toBeVisible();
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(page).toHaveURL(/\/feed\?q=SQLite$/);
    await expect(query).toHaveValue("SQLite");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  });
}
