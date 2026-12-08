import { expect, test } from "@playwright/test";

const feed = "/hackathons/slapjam-3-2026/feed";

for (const width of [1280, 390]) {
  test(`Slapjam preserves ties, title search and return at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("./");
    await page.locator("#hackathons").getByRole("link", { name: /Slapjam #3/ }).click();
    await expect(page).toHaveURL(new RegExp(feed + "$"));
    await expect(page.getByRole("status", { name: "显示 6 / 收录 6 件" })).toBeVisible();
    await expect(page.getByText("总评 · 并列第一", { exact: true })).toHaveCount(2);
    await expect(page.getByText(/总评 · 并列第四/)).toHaveCount(3);
    await expect(page.getByText("总评 · 并列第四；另获最佳主题奖", { exact: true })).toBeVisible();
    await page.screenshot({path: info.outputPath("feed.png"), animations:"disabled"});
    await page.getByRole("checkbox", { name: "仅看已核实获奖" }).check();
    const search = page.getByRole("searchbox", { name: "搜索本届作品" });
    await search.fill("Inklination");
    await expect(page.getByRole("status", { name: "显示 1 / 收录 6 件" })).toBeVisible();
    await page.getByRole("link", { name: "Inklination", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Inklination" })).toBeVisible();
    await expect(page.getByRole("link", {name:/查看原项目/})).toHaveAttribute("href","https://nebitula.itch.io/inklination");
    await expect(page.locator('a[href="https://itch.io/jam/slapjam-ai-3/results"]').first()).toBeVisible();
    await expect(page.getByRole("heading", {name:"类似作品"})).toBeVisible();
    await expect(page.getByRole("link", {name:"INKSLICE",exact:true})).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
    await page.screenshot({path: info.outputPath("detail.png"), animations:"disabled"});
    await page.getByRole("link", {name:/返回赛事作品/}).click();
    await expect(search).toHaveValue("Inklination");
    await expect(page.getByRole("checkbox", { name: "仅看已核实获奖" })).toBeChecked();
  });
}
