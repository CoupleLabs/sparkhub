import { expect, test } from "@playwright/test";

const prefix = process.env.SPARKHUB_TEST_PREFIX || "";

for (const width of [390, 1280]) {
  test(`global tags, favorites and query survive refresh and curation return at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(prefix + "/catalog?wing=daily-curations&view=compact&daily=website");
    const search = page.getByRole("textbox", { name: "全馆检索", exact: true });
    const daily = page.locator("#daily-curations");
    const card = daily.locator("article").filter({ has: page.getByRole("heading", { name: /^givemotion：/ }) });
    const status = page.locator("main [role=status]");
    const favorites = page.getByRole("button", { name: /只看已收藏/ });
    const query = "  分镜   动效 ";
    await expect(page.getByRole("button", { name: "紧凑列表" })).toHaveAttribute("aria-pressed", "true");
    await search.fill("动效 分镜");
    await expect(card).toBeVisible();
    await search.fill(query);
    await card.getByRole("button", { name: /^收藏 givemotion/ }).click();
    await favorites.click();
    const tag = (name: string) => card.getByRole("button", { name: "#" + name, exact: true });
    await tag("动效").click();
    await tag("AI 视频").click();

    const checkFilters = async () => {
      await expect(search).toHaveValue(query);
      await expect(page.getByRole("textbox", { name: "检索全馆灵感与作品" })).toHaveValue(query);
      await expect(favorites).toHaveAttribute("aria-pressed", "true");
      await expect(tag("动效")).toHaveAttribute("aria-pressed", "true");
      await expect(tag("AI 视频")).toHaveAttribute("aria-pressed", "true");
      await expect(status).toContainText("共命中 1");
      await expect(status).toContainText("漫游志 [1]");
      await expect(daily.locator("article")).toHaveCount(1);
      await expect(daily.getByRole("button", { name: /全部漫游/ })).toContainText("[1]");
      await expect.poll(() => new URL(page.url()).searchParams.getAll("tag")).toEqual(["动效", "AI 视频"]);
      const params = new URL(page.url()).searchParams;
      expect(params.get("q")).toBe(query);
      expect(params.get("fav")).toBe("1");
      expect(params.get("wing")).toBe("daily-curations");
      expect(params.get("daily")).toBe("website");
      expect(params.get("view")).toBe("compact");
    };

    await checkFilters();
    await page.reload();
    await checkFilters();
    await card.getByRole("link", { name: /^givemotion：/ }).click();
    await expect(page).toHaveURL(/curations\/givemotion-render-parts\?from=catalog/);
    await page.reload();
    const back = page.getByRole("link", { name: /返回每日漫游/ });
    await expect(back).toHaveAttribute("href", /catalog\?.*tag=.*&tag=.*#daily-curations$/);
    await back.click();
    await checkFilters();

    await card.getByRole("link", { name: /^givemotion：/ }).click();
    const detailTag = page.getByRole("list", { name: "主题标签" }).getByRole("link", { name: "渲染缓存" });
    await expect(detailTag).toHaveAttribute("href", /catalog\?.*tag=.*&tag=.*&tag=/);
    await detailTag.click();
    await expect(status.getByRole("button", { name: "移除标签 渲染缓存" })).toBeVisible();
    await expect(search).toHaveValue(query);
    await status.getByRole("button", { name: "移除标签 渲染缓存" }).click();
    await checkFilters();
    await status.getByRole("button", { name: /重置检索/ }).click();
    await expect(status).toHaveCount(0);
    await expect(search).toHaveValue("");
    await expect(favorites).toHaveAttribute("aria-pressed", "true");
    await expect(page).toHaveURL(/catalog\?wing=daily-curations&fav=1&view=compact&daily=website#daily-curations$/);
  });

  test(`tag-only search loads indexed projects and supports removal from zero results at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(prefix + "/?tag=视频处理&tag=语音交互&wing=hackathons");
    const search = page.getByRole("textbox", { name: "全馆检索", exact: true });
    const status = page.locator("main [role=status]");
    const wing = page.locator("#hackathons");
    const veil = wing.getByRole("link", { name: /^Veil/ });
    await expect(veil).toBeVisible();
    await expect(wing.locator("li")).toHaveCount(1);
    await expect(status).toContainText("黑客松 [1]");
    await expect(search).toHaveValue("");
    await wing.getByRole("button", { name: "#隐私设计" }).click();
    await expect(veil).toHaveAttribute("href", /\?tag=.*&tag=.*&tag=/);
    await search.fill("  vEiL  车牌 ");
    await expect(veil).toHaveAttribute("href", /\?q=.*&tag=.*&tag=.*&tag=/);
    await veil.click();
    await page.getByRole("link", { name: /返回全馆检索/ }).click();
    await expect(search).toHaveValue("  vEiL  车牌 ");
    await expect(veil).toBeVisible();
    expect(new URL(page.url()).searchParams.getAll("tag")).toEqual(["视频处理", "语音交互", "隐私设计"]);
    expect(new URL(page.url()).searchParams.get("wing")).toBe("hackathons");
    await search.fill("Watcher");
    await expect(status).toContainText("共命中 0");
    await expect(veil).toHaveCount(0);
    await status.getByRole("button", { name: "移除标签 视频处理" }).click();
    await status.getByRole("button", { name: "移除标签 隐私设计" }).click();
    await expect(wing.getByRole("link", { name: /^Watcher/ })).toBeVisible();
    await expect(search).toHaveValue("Watcher");
    await expect(status).toContainText("黑客松 [1]");
    await status.getByRole("link", { name: /常设展/ }).click();
    await expect(page.locator("#featured")).toBeVisible();
    await expect(status.getByRole("button", { name: "移除标签 语音交互" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}

test("reading aliases show one topic and hot tags leave the query intact", async ({ page }) => {
  await page.goto(prefix + "/catalog");
  const search = page.getByRole("textbox", { name: "全馆检索", exact: true });
  for (const alias of ["稍后读", "稍后阅读"]) {
    await search.fill(alias);
    const link = page.getByRole("link", { name: /稍后读与订阅阅读 · 查看产品对比/ });
    await expect(link).toHaveAttribute("href", prefix + "/topics/reading-inboxes");
    await expect(page.locator("#daily-curations article")).toHaveCount(4);
  }
  await search.fill("FinTech");
  await page.locator("#top").getByRole("button", { name: "#仪表盘" }).click();
  await page.locator("#featured").getByRole("button", { name: "#金融科技" }).click();
  await expect(search).toHaveValue("FinTech");
  await expect(page.locator("#categories").getByRole("button", { name: /全部展品/ })).toContainText("01");
  await expect(page.locator("main [role=status]")).toContainText("常设展 [1]");
  await search.fill("");
  await expect(page.locator("main [role=status]")).toContainText("常设展 [1]");
  await expect(page.locator("#top").getByRole("button", { name: "#仪表盘" })).toHaveAttribute("aria-pressed", "true");
});
