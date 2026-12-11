import { expect, test } from "@playwright/test";
const prefix = process.env.SPARKHUB_TEST_PREFIX || "";
const detail = "/curations/nodetool-storyboard-takes";

for (const width of [390, 1280]) {
  test(`NodeTool detail, collection and return at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(prefix + "/catalog?q=NodeTool&daily=product&view=compact#daily-curations");
    const headline = page.locator("#daily-curations").getByRole("heading", { name: /^NodeTool：/ });
    await headline.getByRole("link").click();
    await expect(page).toHaveURL(new RegExp(detail));
    await expect(page.getByRole("heading", { level: 1 })).toContainText("NodeTool");
    await expect(page.locator("article")).toContainText("未实测生成、换片或重建");
    await expect(page.locator("article time")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /官方：分镜候选与时间轴重建/ })).toHaveAttribute("href", "https://docs.nodetool.ai/storyboard-editor#assemble-a-timeline");
    const bookmark = page.getByRole("button", { name: /^收藏 NodeTool/ });
    await bookmark.click();
    await page.reload();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.screenshot({ path: "/tmp/spark-node-" + (prefix ? "pages-" : "root-") + width + ".png", fullPage: true });
    await page.getByRole("link", { name: /返回每日漫游/ }).click();
    await expect(headline).toBeVisible();
    expect(new URL(page.url()).searchParams.get("q")).toBe("NodeTool");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}
