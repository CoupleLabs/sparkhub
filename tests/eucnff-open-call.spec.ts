import { expect, test } from "@playwright/test";

const prefix = process.env.SPARKHUB_TEST_PREFIX || "";
const id = "eucnff-ai-cinema-2026";

for (const width of [390, 1280]) {
  test(`film-call dates, separate tracks and original links at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(prefix + "/catalog?q=未来叙事#hackathons");
    const entry = page.getByRole("link", { name: /中国—欧盟电影节/ });
    await expect(entry).toContainText("赛事征集");
    await expect(entry).not.toContainText("件精选作品");
    await entry.click();
    await expect(page).toHaveURL(new RegExp(prefix + "/hackathons/" + id + "$"));
    await expect(page.getByRole("heading", { level: 1 })).toContainText("未来叙事");
    await expect(page.locator("time").nth(1)).toHaveAttribute("datetime", "2027-03-16T06:59:00+08:00");
    const film = page.getByRole("heading", { name: "成片竞赛" }).locator("..");
    await expect(film).toContainText("三年");
    await expect(film.getByRole("link")).toHaveAttribute("href", "https://www.eucnff.com/ai-cinema/apply/");
    const industry = page.getByRole("heading", { name: "产业创新奖" }).locator("..");
    await expect(industry).toContainText("不设现金奖金");
    await expect(industry.getByRole("link")).toHaveAttribute("href", "https://www.eucnff.com/ai-cinema/industry/");
    await expect(page.getByRole("link", { name: /作品 Feed/ })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    if (process.env.SPARKHUB_CAPTURE_DIR) {
      await page.screenshot({ path: `${process.env.SPARKHUB_CAPTURE_DIR}/film-call-${width}.png`, fullPage: true });
    }
    await page.getByRole("link", { name: /返回赛事展厅/ }).click();
    await expect(page.locator("#hackathons")).toBeVisible();
  });
}
