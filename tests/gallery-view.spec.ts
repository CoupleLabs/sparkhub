import { expect, test } from "@playwright/test";

const prefix = process.env.SPARKHUB_TEST_PREFIX || "";

for (const width of [390, 1280]) {
  test(`gallery opens with local previews and keeps all five wings usable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(prefix + "/?view=gallery");
    await expect(page.getByRole("button", { name: "画廊视图" })).toHaveAttribute("aria-pressed", "true");
    const daily = page.locator("#daily-curations");
    await expect(daily.locator("article")).toHaveCount(6);
    await expect(daily.locator("figure img")).toHaveCount(6);
    await expect(daily.locator("img:not([src^='" + prefix + "/product-screens/'])")).toHaveCount(0);
    const projects = page.locator("#hackathons");
    await expect(projects.getByRole("link", { name: "OtaghDB", exact: true })).toBeVisible();
    await expect(projects.locator("iframe")).toHaveCount(0);
    await expect(projects.getByRole("link", { name: /往届赛事归档/ })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);

    const featured = page.locator("#featured");
    await featured.getByRole("button", { name: /^查看展品 FinTech/ }).click();
    await expect(page.getByRole("dialog")).toContainText("FinTech");
    await page.keyboard.press("Escape");
    const ai = page.locator("#ai-contests");
    await ai.getByRole("button", { name: "Midjourney 建筑概念设计", exact: true }).click();
    await expect(page.getByRole("dialog")).toContainText("Midjourney");
    await page.keyboard.press("Escape");
    const sources = page.locator("#sources");
    await expect(sources.getByRole("link", { name: "Mobbin", exact: true })).toHaveAttribute("href", "https://mobbin.com/");
    const save = sources.getByRole("button", { name: "收藏 Mobbin", exact: true });
    await save.click();
    await expect(save).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: /只看已收藏/ }).click();
    await expect(sources.locator("article")).toHaveCount(1);
    await expect(daily.locator("article")).toHaveCount(0);
    await expect(projects.locator("article")).toHaveCount(0);
  });

  test(`daily gallery credits images, links official diagrams and restores filters at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(prefix + "/catalog?wing=daily-curations&view=gallery&daily=product");
    const daily = page.locator("#daily-curations");
    const kinopio = daily.locator("article").filter({ has: page.getByRole("heading", { name: /^Kinopio：/ }) });
    const image = kinopio.getByRole("img", { name: "Kinopio 官方思维导图演示中的空间卡片与连线" });
    await expect(image).toHaveAttribute("src", prefix + "/product-screens/kinopio.png");
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(kinopio.locator("figcaption")).toContainText("Kinopio 媒体包");
    await expect(kinopio.getByRole("link", { name: /图片出处/ })).toHaveAttribute("href", /press-kit\/mindmap\.mp4$/);
    await expect(kinopio.getByRole("link", { name: /许可说明/ })).toHaveAttribute("href", "https://kinopio.club/help/press-kit");
    await expect(kinopio.getByRole("link", { name: /官方图解/ })).toHaveAttribute("href", "https://kinopio.club/help/about");
    const spike = daily.locator("article").filter({ hasText: "Spike Notes" });
    await expect(spike.locator("img, iframe")).toHaveCount(0);
    await expect(spike.getByRole("link", { name: /官方图解/ })).toHaveAttribute("href", "https://www.spikenow.com/help/using-notes/");

    await page.goto(prefix + "/catalog?q=分镜&tag=动效&tag=AI+视频&wing=daily-curations&view=compact&daily=website");
    await expect(page.getByRole("button", { name: "紧凑列表" })).toHaveAttribute("aria-pressed", "true");
    const save = daily.getByRole("button", { name: /^收藏 givemotion/ });
    await save.click();
    const favorites = page.getByRole("button", { name: /只看已收藏/ });
    await favorites.click();
    for (const [label, view] of [["画廊视图", "gallery"], ["舒适视图", ""], ["紧凑列表", "compact"], ["画廊视图", "gallery"]]) {
      await page.getByRole("button", { name: label }).click();
      await expect.poll(() => new URL(page.url()).searchParams.get("view") ?? "").toBe(view);
      await expect(save).toHaveAttribute("aria-pressed", "true");
      await expect(daily.locator("article")).toHaveCount(1);
    }
    await page.reload();
    await expect(page.getByRole("button", { name: "画廊视图" })).toHaveAttribute("aria-pressed", "true");
    await daily.getByRole("link", { name: /^givemotion：/ }).click();
    const back = page.getByRole("link", { name: /返回每日漫游/ });
    await expect(back).toHaveAttribute("href", /catalog\?.*view=gallery&daily=website#daily-curations$/);
    await back.click();
    await expect(save).toHaveAttribute("aria-pressed", "true");
    await expect(favorites).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("textbox", { name: "全馆检索", exact: true })).toHaveValue("分镜");
    expect(new URL(page.url()).searchParams.getAll("tag")).toEqual(["动效", "AI 视频"]);
    expect(new URL(page.url()).searchParams.get("wing")).toBe("daily-curations");
    await expect(daily.locator("article img, article iframe")).toHaveCount(0);
  });

  test(`project gallery supports previews, original demos and text-only results at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(prefix + "/catalog?wing=hackathons&view=gallery");
    const wing = page.locator("#hackathons");
    const card = wing.locator("article").filter({ hasText: "OtaghDB" });
    const image = card.getByRole("img", { name: /^OtaghDB 从卧室照片识别物件/ });
    await expect(image).toHaveAttribute("src", prefix + "/project-previews/otaghdb.webp");
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(card.locator("figcaption")).toContainText("Arash Shalchian");
    await expect(card.getByRole("link", { name: /许可说明/ })).toHaveAttribute("href", /otaghdb.*LICENSE$/);
    await expect(card.getByRole("link", { name: /原始演示/ })).toHaveAttribute("href", /otaghdb.*demo\.gif$/);
    const search = page.getByRole("textbox", { name: "全馆检索", exact: true });
    await search.fill("Nihongo Quest");
    const filteredDemo = wing.getByRole("link", { name: /原始演示/ });
    await expect(filteredDemo).toHaveCount(1);
    await expect(filteredDemo).toHaveAttribute("href", "https://nihongo-quest-six.vercel.app/");
    await expect(wing.locator("img, iframe")).toHaveCount(0);
    await search.fill("Veil");
    await wing.getByRole("button", { name: "#隐私设计" }).click();
    await expect(wing.getByRole("link", { name: /作品来源/ })).toHaveAttribute("href", "https://devpost.com/software/veil-6nywez");
    await expect(wing.locator("img, iframe")).toHaveCount(0);
    await wing.getByRole("link", { name: "Veil", exact: true }).click();
    const back = page.getByRole("link", { name: /返回全馆检索/ });
    await expect(back).toHaveAttribute("href", /catalog\?q=Veil&tag=.*&wing=hackathons&view=gallery#hackathons$/);
    await back.click();
    await expect(wing.getByRole("button", { name: "#隐私设计" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("button", { name: "画廊视图" })).toHaveAttribute("aria-pressed", "true");
  });
}

test("project directory waits for a visible gallery wing and can recover from a failed request", async ({ page }) => {
  let attempts = 0;
  await page.route("**/project-index.json", route => {
    attempts++;
    return route.abort();
  }, { times: 1 });
  await page.goto(prefix + "/catalog?wing=daily-curations&view=gallery");
  await expect(page.locator("#daily-curations figure").first()).toBeVisible();
  expect(attempts).toBe(0);
  await page.getByRole("button", { name: /03 极客造物/ }).click();
  await page.getByRole("button", { name: /作品索引加载失败，重试/ }).click();
  await expect(page.locator("#hackathons article img").first()).toBeVisible();
});
