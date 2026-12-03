import { test, expect, Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { dailyCurations } from "../src/lib/data";

const storageKey = "sparkhub:curatorial-folio";
const featuredTitle = "FinTech 秩序感资产叙事仪表盘";
const featuredOpener = (page: Page) => page.getByRole("button", { name: `查看展品 ${featuredTitle} 详情` });
const dailyOpener = (page: Page) => page.locator("#daily-curations").getByRole("button", { name: /^FlowFest 2025/ });
async function revealDailyOpener(page: Page) {
  const opener = dailyOpener(page);
  if (!(await opener.isVisible())) await page.getByRole("button", { name: /展开全部 .* 条漫游志/ }).click();
  return opener;
}

let runtimeErrors: string[] = [];

test.beforeEach(async ({ page }) => {
  runtimeErrors = [];
  page.on("pageerror", (error) => runtimeErrors.push(error.message));
  await page.goto("/");
});

test.afterEach(() => {
  expect(runtimeErrors, "No unhandled errors, including hydration failures").toEqual([]);
});

test("search inputs, category counts, source counts, empty state and reset agree", async ({ page }) => {
  const search = page.getByRole("textbox", { name: "全馆检索", exact: true });
  await search.fill("  wEbGL  ");
  await expect(page.getByRole("textbox", { name: "检索全馆灵感与作品" })).toHaveValue("  wEbGL  ");
  await expect(page.locator("main [role=status]")).toContainText("共命中 6");
  await page.getByRole("button", { name: /新锐器物 PRODUCTS/ }).click();
  await expect(page.locator("#daily-curations h3")).toHaveCount(0);
  await expect(page.locator("main [role=status]")).toContainText("漫游志 [0]");
  await expect(page.locator("main [role=status]")).toContainText("共命中 5");
  await search.fill("Mobbin");
  await page.getByRole("button", { name: /中文设计来源/ }).click();
  await expect(page.locator("#sources h4")).toHaveCount(0);
  await expect(page.locator("main [role=status]")).toContainText("信源图谱 [0]");
  await page.getByRole("button", { name: /全部信源/ }).click();
  await expect(page.locator("#sources h4")).toHaveCount(2);
  await expect(page.locator("main [role=status]")).toContainText("信源图谱 [2]");
  await search.fill("zz_no_matching_sparkhub_item");
  await expect(page.locator("main [role=status]")).toContainText("共命中 0");
  await page.getByRole("button", { name: /RESET FILTER/ }).click();
  await expect(search).toHaveValue("");
  await expect(page.locator("main [role=status]")).toHaveCount(0);
  // Clearing the free-text query preserves the selected product category.
  const daily = page.locator("#daily-curations");
  await expect(daily.getByRole("button", { name: /新锐器物 PRODUCTS/ })).toHaveAttribute("aria-pressed", "true");
  await expect(daily.locator("h3")).toHaveCount(dailyCurations.filter((item) => item.category === "product").length);
  await daily.getByRole("button", { name: /全部漫游 ALL DISPATCHES/ }).click();
  await expect(daily.locator("h3")).toHaveCount(6);
});

test("bookmarks survive reload and removal without hydration errors", async ({ page }) => {
  await page.getByRole("button", { name: `收藏 ${featuredTitle}`, exact: true }).click();
  await expect(page.getByTitle("打开我的策展画夹")).toContainText("1");
  await page.reload();
  await expect(page.getByTitle("打开我的策展画夹")).toContainText("1");
  await page.getByTitle("打开我的策展画夹").click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: featuredTitle })).toBeVisible();
  await page.getByRole("button", { name: "从画夹移除" }).click();
  await expect(page.getByRole("dialog")).toContainText("暂无已收藏");
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.getByTitle("打开我的策展画夹")).toContainText("0");
});

test("invalid stored bookmarks are ignored and can be replaced", async ({ page }) => {
  await page.evaluate((key) => localStorage.setItem(key, "not json"), storageKey);
  await page.reload();
  await page.getByRole("button", { name: `收藏 ${featuredTitle}`, exact: true }).click();
  await expect(page.getByTitle("打开我的策展画夹")).toContainText("1");

  // Unknown/stale IDs do not inflate bookmark counts
  await page.evaluate(
    (key) => localStorage.setItem(key, JSON.stringify(["stale-deleted-id", "1"])),
    storageKey
  );
  await page.reload();
  await expect(page.getByTitle("打开我的策展画夹")).toContainText("1");
});

test("all dialog types contain keyboard focus and restore their opener", async ({ page }) => {
  const openers = [featuredOpener(page), await revealDailyOpener(page), page.locator("#ai-contests h3 button").first(), page.getByTitle("打开我的策展画夹")];
  for (const opener of openers) {
    await opener.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect.poll(() => dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    // Cycle beyond the number of controls in either direction.
    for (const key of ["Tab", "Shift+Tab"]) {
      for (let i = 0; i < 16; i++) {
        await page.keyboard.press(key);
        const focusSafe = await dialog.evaluate((el) => document.activeElement === document.body || el.contains(document.activeElement));
        expect(focusSafe).toBe(true);
      }
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  }
});

test("featured navigation, modal bookmarks, backdrop and tag search still work", async ({ page }) => {
  await featuredOpener(page).click();
  const dialog = page.getByRole("dialog");
  await page.keyboard.press("ArrowRight");
  await expect(dialog).toContainText("Symbiosis");
  await page.keyboard.press("ArrowLeft");
  await expect(dialog).toContainText(featuredTitle);
  await dialog.getByRole("button", { name: /APPRECIATE/ }).click();
  await expect(dialog.getByRole("button", { name: /SAVED/ })).toBeVisible();
  await dialog.click({ position: { x: 2, y: 2 } });
  await expect(dialog).toHaveCount(0);
  await (await revealDailyOpener(page)).click();
  await dialog.getByRole("button", { name: "#Awwwards", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("textbox", { name: "全馆检索", exact: true })).toHaveValue("Awwwards");
});

for (const viewport of [{ width: 390, height: 667 }, { width: 320, height: 568 }]) {
  test(`featured dialog scrolls and controls remain reachable at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    if (viewport.width === 320) {
      await expect(page.getByRole("region", { name: "快捷浏览与视图控制栏" })).toHaveCSS("position", "static");
      await expect(page.locator("header").first()).toHaveCSS("position", "sticky");
    }
    await featuredOpener(page).click();
    const dialog = page.getByRole("dialog");
    const close = dialog.getByRole("button", { name: /ESC \/ CLOSE/ });
    await expect(close).toBeInViewport();
    const panel = await dialog.locator(":scope > div").boundingBox();
    expect(panel!.y).toBeGreaterThanOrEqual(0);
    ex…8135 tokens truncated…Lens/ });
    await bookmark.click();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(search).toHaveValue("人工复核");
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await search.fill("版本对照");
    const image = curations.locator("article").filter({ has: page.getByRole("heading", { name: /^Layerive/ }) });
    await expect(image.getByRole("link", { name: /作者原帖/ })).toHaveAttribute("href", "https://www.v2ex.com/t/1246056");
    await expect(image.locator("time")).toHaveCount(0);
    await expect(page.getByText("RADAR · 累计精选")).toBeAttached();
    await expect(page.locator("footer")).not.toContainText("EDITION: 2026.10");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    if (process.env.SPARKHUB_PREVIEW_SCREENSHOTS === "1") {
      await image.scrollIntoViewIfNeeded();
      await page.screenshot({ path: info.outputPath(`sparkhub-${width}-v2ex.png`) });
    }
  });
}

for (const width of [1280, 390]) {
  test(`search and save indexed projects across editions at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const query = page.getByRole("textbox", { name: "全馆检索", exact: true });
    const wing = page.locator("#hackathons");
    await query.fill("多物体识别");
    await expect(wing.getByRole("link", { name: /^Capy Kondo/ })).toBeVisible();
    await wing.getByRole("link", { name: /^OtaghDB/ }).click();
    const bookmark = page.getByRole("button", { name: "收藏 OtaghDB", exact: true });
    await bookmark.click();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.getByTitle("打开我的策展画夹").click();
    const dialog = page.getByRole("dialog");
    const path = "/hackathons/huskyhack-toronto-2026/projects/otaghdb";
    await expect(dialog.getByRole("link", { name: /作品详情/ })).toHaveAttribute("href", new RegExp(path + "$"));
    const pending = page.waitForEvent("download");
    await dialog.getByRole("button", { name: /导出策展笔记/ }).click();
    const download = await pending;
    const note = await readFile((await download.path())!, "utf8");
    expect(note).toContain(path);
    expect(note).toContain("https://github.com/A-Shalchian/otaghdb/");
    await dialog.getByRole("link", { name: /作品详情/ }).click();
    await expect(dialog).toHaveCount(0);
    await page.goto("/catalog");
    await page.getByRole("button", { name: /只看已收藏/ }).click();
    await expect(wing.getByRole("link", { name: /^OtaghDB/ })).toBeVisible();
    await expect(wing.getByRole("link", { name: /^Capy Kondo/ })).toHaveCount(0);
    await wing.getByRole("button", { name: "收藏 OtaghDB", exact: true }).click();
    await expect(wing.getByRole("link", { name: /^OtaghDB/ })).toHaveCount(0);
  });
}

test("a failed project search can be retried with the current query", async ({ page }) => {
  await page.route("**/project-index.json", route => route.abort(), { times: 1 });
  const search = page.getByRole("textbox", { name: "全馆检索", exact: true });
  await search.fill("otagh");
  await page.getByRole("button", { name: "作品索引加载失败，重试" }).click();
  await expect(page.locator("#hackathons").getByRole("link", { name: /^OtaghDB/ })).toBeVisible();
  await expect(page.locator("main [role=status]")).toContainText("黑客松 [1]");
});

test("the folio keeps existing bookmarks visible and exports only a complete list", async ({ page }) => {
  await page.evaluate(key => {
    localStorage.setItem(key, JSON.stringify(["1", "/hackathons/huskyhack-toronto-2026/projects/otaghdb"]));
  }, storageKey);
  await page.reload();
  await page.route("**/project-index.json", route => route.abort(), { times: 1 });
  await page.getByTitle("打开我的策展画夹").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: featuredTitle })).toBeVisible();
  const retry = dialog.getByRole("button", { name: /作品索引加载失败/ });
  await expect(retry).toBeVisible();
  await expect(dialog.getByRole("button", { name: /导出策展笔记/ })).toHaveCount(0);
  await retry.click();
  await expect(dialog.getByRole("heading", { name: "OtaghDB" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: /导出策展笔记/ })).toBeVisible();
});

for (const width of [1280, 390]) {
  test(`Tripothon separates official ranks and restores work filters at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.locator("#hackathons").getByRole("link", { name: /Tripothon S1/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: /Tripothon S1/ })).toBeVisible();
    await expect(page.getByRole("link", { name: "Aural Matter" })).toBeVisible();
    await page.getByLabel("仅看已核实获奖").check();
    await expect(page.getByRole("link", { name: "Aural Matter" })).toHaveCount(0);
    await expect(page.getByText("全球总评 · 第三名", { exact: true })).toBeVisible();
    await expect(page.getByText("旧金山 Demo Day · 第二名", { exact: true })).toBeVisible();
    await page.getByLabel("标签", { exact: true }).selectOption("人工复核");
    await page.getByRole("link", { name: "Dear Little Me" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Dear Little Me" })).toBeVisible();
    await expect(page.getByRole("link", { name: /查看原项目/ })).toHaveAttribute("href", "https://developers.tripo3d.ai/zh/showcase/dear-little-me");
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(page.getByLabel("标签", { exact: true })).toHaveValue("人工复核");
    await expect(page.getByLabel("仅看已核实获奖")).toBeChecked();
    await expect(page.getByRole("status")).toContainText("显示 1 / 收录 3 件");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    if (process.env.SPARKHUB_PREVIEW_SCREENSHOTS === "1") {
      await page.screenshot({ path: info.outputPath(`sparkhub-${width}-tripothon.png`) });
    }
  });
}

for (const width of [1280, 390]) {
  test(`homepage → V2EX → product details at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 667 });
    await page.goto("/");
    await page.locator("#sources").getByRole("button", { name: /新品与原型发现/ }).click();
    await page.locator("#sources").getByRole("link", { name: /V2EX · 分享创造/ }).click();
    await expect(page).toHaveURL(/\/sources\/v2ex-share-creation$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("V2EX · 分享创造");

    const paper = page.getByRole("link", { name: /PaperLens/ });
    await paper.click();
    await expect(page).toHaveURL(/\/products\/paperlens-ocr-review$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("PaperLens");
    await page.getByRole("button", { name: "收藏 PaperLens", exact: true }).click();
    await page.reload();
    await expect(page.getByRole("link", { name: /阅读作者原帖/ })).toHaveAttribute("href", "https://www.v2ex.com/t/1260950");
    await page.getByRole("link", { name: /← V2EX/ }).click();
    await expect(paper).toBeInViewport();
    await page.getByRole("link", { name: /Layerive/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Layerive");
    await expect(page.getByRole("link", { name: /阅读作者原帖/ })).toHaveAttribute("href", "https://www.v2ex.com/t/1246056");

    await page.getByTitle("打开我的策展画夹").click();
    await page.getByRole("dialog").getByRole("link", { name: /作品详情/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("PaperLens");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.goto("/?q=PaperLens");
    await page.locator("#daily-curations").getByRole("link", { name: /^PaperLens/ }).click();
    await expect(page).toHaveURL(/\/products\/paperlens-ocr-review$/);
  });
}

for (const width of [390, 1280]) {
  test(`home restores the exhibition and five wings at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 780 });
    await expect(page.locator("#top h1")).toContainText("发现灵感");
    await expect(page.getByLabel("包豪斯几何星盘构成艺术")).toBeVisible();
    await expect(page.getByRole("region", { name: "快捷浏览与视图控制栏" })).toBeVisible();
    const ids = await page.locator("main section[id]").evaluateAll(nodes => nodes.map(node => node.id));
    expect(ids).toEqual(["top", "daily-curations", "categories", "featured", "hackathons", "ai-contests", "sources"]);
    await expect(page.locator("footer").getByRole("link", { name: "每日策展" })).toHaveAttribute("href", "#daily-curations");
    await page.goto("/catalog");
    await expect(page.getByRole("heading", { name: "完整馆藏目录" })).toBeVisible();
    await page.getByRole("link", { name: "返回策展首页" }).click();
    await expect(page).toHaveURL("/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}


for (const query of ["我想做一个日记本", "记事本"]) {
  test(`research similar products from the home search: ${query}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.getByLabel("包豪斯几何星盘构成艺术")).toBeVisible();
    const search = page.getByRole("textbox", { name: "全馆检索", exact: true });
    await search.fill(query);
    await search.press("Enter");
    await expect(page).toHaveURL("/topics/journals-and-notes");
    await expect(page.locator("main h3")).toHaveText(["RedNotebook", "Joplin", "QOwnNotes"]);
    for (const img of await page.locator("main img").all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    }
    await page.getByRole("link", { name: "RedNotebook", exact: true }).click();
    await expect(page.getByRole("heading", { name: "取舍" })).toBeVisible();
    await expect(page.getByRole("link", { name: /访问产品官网/ })).toHaveAttribute("href", "https://rednotebook.app/");
    await page.getByRole("link", { name: /Joplin ·/ }).first().click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Joplin");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}

test("read successive projects in one hackathon", async ({ page }) => {
  await page.goto("/hackathons/ai-companion-tokyo-2026");
  await page.getByRole("link", { name: "Nihongo Quest" }).click();
  await page.getByRole("link", { name: /下一件 · Tomodesk/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tomodesk");
  await page.getByRole("link", { name: /上一件 · Nihongo Quest/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nihongo Quest");
});

for (const width of [1280, 390]) {
  test(`Paris entries preserve award filters and original demo access at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.locator("#hackathons").getByRole("link", { name: /Physical AI Builders Day/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: /Physical AI Builders Day/ })).toBeVisible();
    await expect(page.getByText("DuckFightClub 赛道 · 获奖", { exact: true })).toBeVisible();
    await page.getByLabel("仅看已核实获奖").check();
    await page.getByLabel("标签", { exact: true }).selectOption("人工复核");
    await page.getByRole("link", { name: "Firewatch", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Firewatch" })).toBeVisible();
    await expect(page.getByRole("link", { name: /打开原始演示/ })).toHaveAttribute("href", /loom.com\/share\/c9a5443535414beaa35c85d87f5f97f8$/);
    await expect(page.getByRole("link", { name: /核对官方奖项/ })).toHaveAttribute("href", /h_14jiVuBIOdE\/results$/);
    if (process.env.SPARKHUB_PREVIEW_SCREENSHOTS === "1") {
      await page.screenshot({ path: info.outputPath(`sparkhub-${width}-paris.png`) });
    }
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(page.getByLabel("标签", { exact: true })).toHaveValue("人工复核");
    await expect(page.getByLabel("仅看已核实获奖")).toBeChecked();
    await expect(page.getByRole("status")).toContainText("显示 1 / 收录 2 件");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}

for (const width of [1280, 390]) {
  test(`EgoPlay shows its scheduled date and original presentation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.getByRole("textbox", { name: "全馆检索", exact: true }).fill("EgoPlay");
    const card = page.locator("#daily-curations article").filter({ hasText: "EgoPlay" });
    await expect(card).toHaveCount(1);
    await expect(card.locator("time")).toHaveAttribute("datetime", "2026-12-01");
    await expect(card.getByRole("link", { name: /作者讲稿与演示/ })).toHaveAttribute("href", "https://guochengqian.github.io/talks/egoplay/");
    await expect(card).toContainText("不是已上线");
  });
}

for (const width of [1280, 390]) {
  test(`Many-Videos Browsing is searchable and links to author material at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.getByRole("textbox", { name: "全馆检索", exact: true }).fill("Many-Videos Browsing");
    const card = page.locator("#daily-curations article").filter({ hasText: "Many-Videos Browsing" });
    await expect(card).toHaveCount(1);
    await expect(card.locator("time")).toHaveAttribute("datetime", "2026-12-01");
    await expect(card.getByRole("link", { name: /作者论文与界面示例/ })).toHaveAttribute("href", "https://anranqi.github.io/img/mvb_author.pdf");
    await card.getByRole("button", { name: /^收藏 Many-Videos Browsing/ }).click();
    await expect(card.getByRole("button", { name: /^收藏 Many-Videos Browsing/ })).toHaveAttribute("aria-pressed", "true");
  });
}

for (const width of [1280, 390]) {
  test(`MemComposer keeps source and programme date distinct at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.getByRole("textbox", { name: "全馆检索", exact: true }).fill("MemComposer");
    const card = page.locator("#daily-curations article").filter({ hasText: "MemComposer" });
    await expect(card).toHaveCount(1);
    await expect(card.locator("time")).toHaveAttribute("datetime", "2026-12-04");
    await expect(card.getByRole("link", { name: /作者论文与原始演示/ })).toHaveAttribute("href", "https://cusuh.github.io/MemComposer/");
    await expect(card).toContainText("不是大会回放");
    await card.getByRole("button", { name: /^收藏 MemComposer/ }).click();
    await expect(card.getByRole("button", { name: /^收藏 MemComposer/ })).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    if (process.env.SPARKHUB_PREVIEW_SCREENSHOTS === "1") {
      await card.screenshot({ path: info.outputPath(`sparkhub-${width}-memcomposer.png`) });
    }
  });
}

for (const width of [1280, 390]) {
  test(`AI Creativity Awards preserves scoped awards and filters at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.getByRole("textbox", { name: "全馆检索", exact: true }).fill("AI Creativity Awards");
    await page.locator("#hackathons").getByRole("link", { name: /AI Creativity Awards 2026/ }).click();
    await expect(page.getByText(/设计大赛 · 结果公布/)).toBeVisible();
    await page.getByRole("searchbox").fill("Hallucinations");
    await page.getByLabel("仅看已核实获奖").check();
    await page.getByRole("link", { name: "Hallucinations of the Unseen", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Hallucinations of the Unseen" })).toBeVisible();
    await expect(page.getByRole("link", { name: /核对官方奖项/ })).toHaveAttribute("href", /AICA-24E02DA8$/);
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(page.getByRole("searchbox")).toHaveValue("Hallucinations");
    await expect(page.getByLabel("仅看已核实获奖")).toBeChecked();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}
