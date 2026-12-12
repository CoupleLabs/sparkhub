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

async function chooseEditionTag(page: Page, tag: string) {
  const group = page.getByRole("group", { name: "按标签筛选作品" });
  const option = group.getByRole("button", { name: tag, exact: true });
  if (!(await option.isVisible())) await group.getByRole("button", { name: /更多标签/ }).click();
  await option.click();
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
  await expect(page.getByRole("textbox", { name: "全馆检索", exact: true })).toHaveValue("");
  await expect(page.getByRole("button", { name: "移除标签 Awwwards" })).toBeVisible();
  await expect(page).toHaveURL(/\?tag=Awwwards/);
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
    expect(panel!.y + panel!.height).toBeLessThanOrEqual(viewport.height);
    const closeBounds = await close.boundingBox();
    expect(closeBounds!.x).toBeGreaterThanOrEqual(panel!.x);
    expect(closeBounds!.x + closeBounds!.width).toBeLessThanOrEqual(panel!.x + panel!.width);
    const save = dialog.getByRole("button", { name: /APPRECIATE/ });
    await save.scrollIntoViewIfNeeded();
    await expect(save).toBeInViewport();
    await save.click();
    await expect(close).toBeInViewport();
    await page.screenshot({ path: test.info().outputPath("mobile-dialog.png") });
    await close.click();
    await expect(dialog).toHaveCount(0);
  });
}

for (const mobile of [false, true]) {
  test(`Markdown download includes all five types of bookmarks (${mobile ? "mobile" : "desktop"})`, async ({ page }) => {
    if (mobile) await page.setViewportSize({ width: 390, height: 667 });
    for (const id of ["featured", "ai-contests", "sources"]) {
      await page.locator(`#${id} button[aria-label^="收藏"]`).first().click();
    }
    const lovable = page.getByRole("button", { name: /^收藏 Lovable/ });
    if (!(await lovable.isVisible())) await page.getByRole("button", { name: /展开全部 .* 条漫游志/ }).click();
    await lovable.click();
    await page.goto("/products/jayu-ai-assistant");
    await page.getByRole("button", { name: "收藏 Jayu (自由)", exact: true }).first().click();
    await page.goto("/");
    await page.getByTitle("打开我的策展画夹").click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "每日漫游 [1]", exact: true }).click();
    const exportButton = dialog.getByRole("button", { name: /导出策展笔记/ });
    await expect(exportButton).toBeInViewport();
    const pending = page.waitForEvent("download");
    await exportButton.click();
    const download = await pending;
    expect(await download.failure()).toBeNull();
    expect(download.suggestedFilename()).toMatch(/^sparkhub-curatorial-folio-\d{4}-\d{2}-\d{2}\.md$/);
    const content = await readFile((await download.path())!, "utf8");
    expect(content).toContain("典藏总量：5");
    expect(content.match(/^### /gm)).toHaveLength(5);
    for (const text of [featuredTitle, "Lovable", "Jayu (自由)", "Midjourney 建筑概念设计", "Mobbin", "**标签**", "https://mobbin.com/"]) expect(content).toContain(text);
    await download.saveAs(test.info().outputPath(download.suggestedFilename()));
  });
}

test("copy citation writes the actual clipboard and resets on another item", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.bringToFront();
  const previous = await page.evaluate(() => navigator.clipboard.readText());
  try {
    await (await revealDailyOpener(page)).click();
    const dialog = page.getByRole("dialog");
    const title = await dialog.locator("h3").innerText();
    const href = await dialog.getByRole("link").getAttribute("href");
    await dialog.getByRole("button", { name: /复制学术引文/ }).click();
    await expect(dialog.getByRole("status")).toContainText("引文已复制");
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard).toContain(title);
    expect(clipboard).toContain(href!);
    expect(clipboard).toContain("[SparkHub 策展档案 CURATION · 13]");
    await page.keyboard.press("Escape");
    await page.locator("#ai-contests h3 button").first().click();
    await expect(dialog.getByRole("status")).toBeEmpty();
    await dialog.getByRole("button", { name: /复制学术引文/ }).click();
    await expect(dialog.getByRole("status")).toContainText("引文已复制");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("Midjourney");
  } finally {
    await page.evaluate((text) => navigator.clipboard.writeText(text), previous);
  }
});

for (const failure of ["denied", "unavailable"]) {
  test(`clipboard ${failure} offers manual text without false success`, async ({ page }) => {
    await page.evaluate((mode) => {
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: mode === "unavailable" ? undefined : { writeText: () => Promise.reject(new DOMException("Denied", "NotAllowedError")) } });
    }, failure);
    await (await revealDailyOpener(page)).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: /复制学术引文/ }).click();
    await expect(dialog.getByRole("status")).toContainText("复制失败");
    await expect(dialog.getByRole("status")).not.toContainText("已复制");
    await expect(dialog.getByRole("textbox", { name: "手动复制引文" })).toHaveValue(/FlowFest 2025/);
  });
}

test("export creation failure offers a retry", async ({ page }) => {
  await page.getByRole("button", { name: `收藏 ${featuredTitle}`, exact: true }).click();
  await page.getByTitle("打开我的策展画夹").click();
  await page.evaluate(() => {
    const original = URL.createObjectURL;
    URL.createObjectURL = () => {
      URL.createObjectURL = original;
      throw new Error("Download unavailable");
    };
  });
  await page.getByRole("button", { name: /导出策展笔记/ }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toHaveText("导出失败，请重试。");
  await expect(page.getByRole("button", { name: /导出策展笔记/ })).toBeEnabled();
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: /导出策展笔记/ }).click();
  expect(await (await pending).failure()).toBeNull();
  await expect(page.getByRole("dialog").getByRole("alert")).toHaveCount(0);
});

test("dark mode toggle switches theme, syncs across tabs, and persists across reload", async ({ page, context }) => {
  const secondTab = await context.newPage();
  await secondTab.goto("/");

  const themeBtn = page.getByRole("button", { name: "切换深色或浅色模式" });
  const initialTheme = await page.locator("html").getAttribute("data-theme");
  await themeBtn.click();
  const nextTheme = initialTheme === "dark" ? "light" : "dark";
  await expect(page.locator("html")).toHaveAttribute("data-theme", nextTheme);
  await expect(secondTab.locator("html")).toHaveAttribute("data-theme", nextTheme);

  await secondTab.close();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", nextTheme);
  await themeBtn.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", initialTheme ?? "light");
});

test("theme catches up when another tab changes it before hydration", async ({ page, context }) => {
  await page.evaluate(() => localStorage.setItem("sparkhub:theme", "light"));
  const secondTab = await context.newPage();
  let resumeScripts!: () => void;
  const scriptsPaused = new Promise<void>((resolve) => {
    resumeScripts = resolve;
  });
  await secondTab.route("**/_next/static/**", async (route) => {
    if (route.request().resourceType() === "script") await scriptsPaused;
    await route.continue();
  });

  try {
    await secondTab.goto("/", { waitUntil: "commit" });
    await expect(secondTab.locator("html")).toHaveAttribute("data-theme", "light");
    const storageChange = await secondTab.evaluateHandle(() => ({
      received: new Promise<void>((resolve) => {
        window.addEventListener("storage", (event) => {
          if (event.key === "sparkhub:theme" && event.newValue === "dark") resolve();
        });
      }),
    }));
    await page.evaluate(() => localStorage.setItem("sparkhub:theme", "dark"));
    await storageChange.evaluate(({ received }) => received);
  } finally {
    resumeScripts();
  }

  await expect(secondTab.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(secondTab.getByRole("button", { name: "切换深色或浅色模式" }))
    .toHaveAttribute("title", "切换为浅色纸本模式");
});

test("invalid cat and source URL query params fall back to all without emptying sections", async ({ page }) => {
  await page.goto("/?cat=nonexistent_category&source=nonexistent_source");
  await expect(page.locator("#featured h3")).toHaveCount(6);
  await expect(page.locator("#sources h4")).toHaveCount(12);
});

test("quick view bar progressive disclosure, wing focus, compact view and favorites-only filter work", async ({ page }) => {
  // Progressive disclosure defaults to 6 items in daily-curations and expands on click
  await expect(page.locator("#daily-curations h3")).toHaveCount(6);
  await page.getByRole("button", { name: `展开全部 ${dailyCurations.length} 条漫游志` }).click();
  await expect(page.locator("#daily-curations h3")).toHaveCount(dailyCurations.length);
  await page.getByRole("button", { name: /收起部分漫游志/ }).click();
  await expect(page.locator("#daily-curations h3")).toHaveCount(6);

  // Wing focus isolates a single wing and expands it automatically
  const toolbar = page.getByRole("region", { name: "快捷浏览与视图控制栏" });
  await toolbar.getByRole("button", { name: /01 每日漫游/ }).click();
  await expect(page.locator("#featured")).toHaveCount(0);
  await expect(page.locator("#daily-curations h3")).toHaveCount(dailyCurations.length);
  await toolbar.getByRole("button", { name: /全部展区/ }).click();
  await expect(page.locator("#featured")).toBeVisible();

  // Compact view density toggle
  const compactBtn = toolbar.getByRole("button", { name: "紧凑列表" });
  await compactBtn.click();
  await expect(compactBtn).toHaveAttribute("aria-pressed", "true");

  // Favorites-only in-page filter
  await page.getByRole("button", { name: `收藏 ${featuredTitle}`, exact: true }).click();
  const favFilterBtn = toolbar.getByRole("button", { name: /只看已收藏/ });
  await favFilterBtn.click();
  await expect(favFilterBtn).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#featured h3")).toHaveCount(1);
  await expect(page.locator("#daily-curations h3")).toHaveCount(0);
});

test("telemetry bar syncs with hackathon platform filter, favorites-only filter, and URL state", async ({ page }) => {
  // Bookmark one featured item and filter by favoritesOnly + search query
  await page.getByRole("button", { name: `收藏 ${featuredTitle}`, exact: true }).click();
  const toolbar = page.getByRole("region", { name: "快捷浏览与视图控制栏" });
  await toolbar.getByRole("button", { name: /只看已收藏/ }).click();

  const search = page.getByRole("textbox", { name: "全馆检索", exact: true });
  await search.fill("2026");
  await expect(page.locator("main [role=status]")).toContainText("共命中 0");

  await search.fill("FinTech");
  await expect(page.locator("main [role=status]")).toContainText("共命中 1");
  await expect(page.locator("main [role=status]")).toContainText("常设展 [1]");

  // URL query parameters reflect current filter state and survive reload
  await expect(page).toHaveURL(/\?q=FinTech&fav=1/);
  await page.reload();
  await expect(search).toHaveValue("FinTech");
  await expect(toolbar.getByRole("button", { name: /只看已收藏/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("main [role=status]")).toContainText("共命中 1");
});

test("product detail page supports bookmarking and theme toggle", async ({ page }) => {
  await page.goto("/products/jayu-ai-assistant");
  const initialTheme = await page.locator("html").getAttribute("data-theme");
  await page.getByRole("button", { name: "切换深色或浅色模式" }).click();
  const nextTheme = initialTheme === "dark" ? "light" : "dark";
  await expect(page.locator("html")).toHaveAttribute("data-theme", nextTheme);

  const heroBookmarkBtn = page.getByRole("button", { name: "收藏 Jayu (自由)" }).first();
  await heroBookmarkBtn.click();
  await expect(page.getByTitle("打开我的策展画夹")).toContainText("1");
});



for (const width of [1280, 390]) {
  test(`evergreen and dated entries work at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    const wing = page.locator("#daily-curations");
    const website = wing.locator("article").filter({ has: page.getByRole("heading", { name: /HOVERSTAT/ }) });
    const event = wing.locator("article").filter({ has: page.getByRole("heading", { name: /VexoHacks/ }) });
    if (!(await website.isVisible())) await wing.getByRole("button", { name: /展开全部 .* 条漫游志/ }).click();
    await expect(website).toBeVisible();
    await expect(website.locator("time")).toHaveCount(0);
    await expect(wing).not.toContainText("ISSUE 2026-10-27");
    await expect(page.locator("header").first()).not.toContainText("VOL. IV · № 2026.10");
    await expect(event.locator("time")).toHaveAttribute("datetime", "2026-11-14");
    await expect(event.getByRole("link", { name: /Devpost/ })).toHaveAttribute("href", "https://vexohacks.devpost.com/project-gallery");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.getByRole("textbox", { name: "全馆检索", exact: true }).fill("VexoHacks");
    await expect(event).toBeVisible();
    await expect(wing.getByRole("heading", { name: /Veil/ })).toBeVisible();
    if (process.env.SPARKHUB_PREVIEW_SCREENSHOTS === "1") {
      await wing.locator("h2").scrollIntoViewIfNeeded();
      await page.screenshot({ path: info.outputPath(`sparkhub-${width}-gallery.png`) });
    }
    await event.getByRole("link", { name: /VexoHacks/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: /VexoHacks/ })).toBeVisible();
    await expect(page.locator("time")).toHaveText("2026-11-14");
    await expect(page.getByRole("link", { name: /官方完整展廊/ })).toHaveAttribute("href", "https://vexohacks.devpost.com/project-gallery");
  });
}

for (const width of [1280, 390]) {
  test(`edition filters and project detail preserve the return state at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.getByRole("textbox", { name: "全馆检索", exact: true }).fill("VexoHacks");
    await page.locator("#hackathons").getByRole("link", { name: /VexoHacks/ }).click();
    await expect(page.getByRole("status")).toContainText("显示 6");
    await chooseEditionTag(page, "隐私设计");
    await page.getByRole("checkbox", { name: /仅看已核实获奖/ }).check();
    await page.getByRole("searchbox").fill("Veil");
    await expect(page.getByRole("status")).toContainText("显示 1");
    await page.getByRole("link", { name: "Veil" }).click();
    await expect(page).toHaveURL(/projects\/veil\?/);
    await expect(page.getByRole("heading", { level:1, name:"Veil" })).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("heading", { name:"按共同标签找类似作品" })).toBeVisible();
    await expect(page.getByRole("link", { name:"查看原项目与奖项依据 ↗" })).toHaveAttribute("href", "https://devpost.com/software/veil-6nywez");
    await page.getByRole("link", { name:/返回赛事作品/ }).click();
    await expect(page.getByRole("searchbox")).toHaveValue("Veil");
    await expect(page.getByRole("button", { name: "隐私设计", exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("status")).toContainText("显示 1");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}

for (const width of [1280, 390]) {
  test(`Gemma selection shows track awards, media links and returns at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.getByRole("textbox", { name: "全馆检索", exact: true }).fill("Google Gemma");
    await page.locator("#hackathons").getByRole("link", { name: /Google Gemma 硬件黑客松/ }).click();
    await expect(page.getByRole("link", { name: /29 个公开 LiteRT 项目/ })).toBeVisible();
    await expect(page.getByRole("status")).toContainText("显示 6");
    await page.getByRole("checkbox", { name: /仅看已核实获奖/ }).check();
    await expect(page.getByRole("status")).toContainText("显示 4");
    await page.getByRole("searchbox").fill("DJemma");
    await page.getByRole("link", { name: "DJemma" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "DJemma" })).toBeVisible();
    await expect(page.getByText("Best Use of LiteRT · 第二名", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: /打开原始演示/ })).toHaveAttribute("href", "https://youtu.be/BJOgSw6m3HI");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(page.getByRole("searchbox")).toHaveValue("DJemma");
    await expect(page.getByRole("status")).toContainText("显示 1");
  });
}

for (const width of [1280, 390]) {
  test(`photo intake projects preserve tagged return and cross-edition reading at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("hackathons/huskyhack-toronto-2026?tag=多物体识别&award=1");
    await expect(page.getByRole("status")).toContainText("显示 1 / 收录 1");
    await expect(page.getByRole("checkbox", { name: /仅看已核实获奖/ })).toHaveCount(0);
    await page.getByRole("link", { name: "OtaghDB" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "OtaghDB" })).toBeVisible();
    await expect(page.getByRole("link", { name: /打开原始演示/ })).toHaveAttribute("href", /docs\/demo\.gif$/);
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(page.getByRole("button", { name: "多物体识别", exact: true })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("link", { name: "OtaghDB" }).click();
    await page.getByRole("link", { name: "Capy Kondo" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Capy Kondo" })).toBeVisible();
    await expect(page.getByRole("link", { name: "OtaghDB" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}

for (const width of [1280, 390]) {
  test(`design awards show announcement dates and direct award evidence at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.getByRole("textbox", { name: "全馆检索", exact: true }).fill("Apple Design Awards");
    await page.locator("#hackathons").getByRole("link", { name: /Apple Design Awards 2026/ }).click();
    await expect(page.getByText(/设计大赛 · 结果公布/)).toBeVisible();
    await page.getByRole("searchbox").fill("Guitar Wiz");
    await page.getByRole("link", { name: "Guitar Wiz" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Guitar Wiz" })).toBeVisible();
    await expect(page.getByRole("link", { name: /核对官方奖项/ })).toHaveAttribute("href", /apple-reveals-winners/);
    await expect(page.getByText("设计赛事作品", { exact: false }).first()).toBeVisible();
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(page.getByRole("searchbox")).toHaveValue("Guitar Wiz");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}

for (const width of [1280, 390]) {
  test(`current-year catalog keeps 2024 Gemini competition in a separate archive at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const wing = page.locator("#hackathons");
    await expect(wing.getByRole("heading", { name: /^(今年的|最近收录的)黑客松与设计大赛$/ })).toBeVisible();
    await expect(wing.getByRole("link", { name: /Gemini API 全球开发者大赛/ })).toHaveCount(0);
    await expect(wing.locator("li a").first()).toBeVisible();
    await wing.getByRole("link", { name: /往届赛事归档/ }).click();
    await expect(page.getByRole("heading", { name: "2024 年" })).toBeVisible();
    await page.getByRole("link", { name: /Gemini API 全球开发者大赛/ }).click();
    await expect(page.getByRole("link", { name: /返回往届赛事归档/ })).toBeVisible();
    await expect(page.locator("a[href='https://github.com/jonathanouyang/jayu']")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}

for (const width of [1280, 390]) {
  test(`Figma edition search and cross-edition links work at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.getByRole("textbox", { name: "全馆检索", exact: true }).fill("Figma Make-a-thon");
    await page.locator("#hackathons").getByRole("link", { name: /Figma Make-a-thon/ }).click();
    await expect(page.getByRole("status")).toContainText("收录 6");
    await chooseEditionTag(page, "手势交互");
    await page.getByRole("searchbox").fill("Airwwave");
    await page.getByRole("link", { name: "Airwwave" }).click();
    await expect(page.getByRole("heading", { name: "Airwwave", level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /核对官方奖项/ })).toHaveAttribute("href", /figma\.com\/blog/);
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(page.getByRole("searchbox")).toHaveValue("Airwwave");
    await page.getByRole("link", { name: "Airwwave" }).click();
    await page.getByRole("link", { name: "DJemma" }).click();
    await expect(page.getByRole("link", { name: "Airwwave" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}

for (const width of [1280, 390]) {
  test(`conference talk can be found, sourced and saved at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.getByRole("textbox", { name: "全馆检索", exact: true }).fill("Kush Agrawal");
    const card = page.locator("#daily-curations article").filter({ hasText: "Duolingo" });
    await expect(card).toHaveCount(1);
    await expect(card.locator("time")).toHaveAttribute("datetime", "2026-11-11");
    await expect(card.getByRole("link", { name: /讲稿与回放/ })).toHaveAttribute("href", "https://ai.engineer/code/2026/talks/online-duolingo-tests");
    await card.getByRole("button", { name: /^收藏 Duolingo/ }).click();
    await page.reload();
    await expect(card.getByRole("button", { name: /^收藏 Duolingo/ })).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}

for (const width of [1280, 390]) {
  test(`creative collection ties dated talks to an undated case at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const articles = page.locator("#daily-curations article");
    await page.getByRole("textbox", { name: "全馆检索", exact: true }).fill("Samuel Colvin");
    const colvin = articles.filter({ hasText: "Samuel Colvin" });
    await expect(colvin.locator("time")).toHaveAttribute("datetime", "2026-10-16");
    await expect(colvin.getByRole("link", { name: /主办方回放/ })).toHaveAttribute("href", /agentengineering.world\/gallery\//);
    await page.getByRole("textbox", { name: "全馆检索", exact: true }).fill("批量影像");
    const artcraft = articles.filter({ hasText: "Brandon Thomas" });
    await expect(artcraft.locator("time")).toHaveAttribute("datetime", "2026-11-12");
    await expect(artcraft.getByRole("link", { name: /讲稿与回放/ })).toHaveAttribute("href", /\/talks\/brandon-thomas$/);
    const figma = articles.filter({ hasText: "Figma Brand Studio" });
    await expect(figma.getByRole("heading")).toBeVisible();
    await expect(figma.locator("time")).toHaveCount(0);
    await expect(figma.getByRole("link", { name: /品牌团队图文/ })).toHaveAttribute("href", /figma.com\/blog\/the-visual-identity-behind-config-2026/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}

for (const width of [1280, 390]) {
  test(`Meta edition preserves scoped awards and related work at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.getByRole("textbox", { name: "全馆检索", exact: true }).fill("Meta Global AI Developer Hackathon");
    await page.locator("#hackathons").getByRole("link", { name: /Meta Global AI Developer Hackathon/ }).click();
    await expect(page.getByRole("status")).toContainText("收录 3");
    await expect(page.getByText("Startup 赛道 · 第一名", { exact: true })).toBeVisible();
    await chooseEditionTag(page, "音乐工具");
    await page.getByRole("link", { name: "Synthexis" }).click();
    await expect(page.getByRole("heading", { name: "Synthexis", level: 1 })).toBeVisible();
    await expect(page.getByText("附加奖 · Best Creative Build", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "DJemma" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Airwwave" })).toBeVisible();
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(page.getByRole("button", { name: "音乐工具", exact: true })).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}

for (const width of [1280, 390]) {
  test(`launch sources and original product evidence are discoverable at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    const atlas = page.locator("#sources");
    await atlas.getByRole("button", { name: /新品与原型发现/ }).click();
    await expect(atlas.getByRole("heading", { name: "Show HN New" })).toBeVisible();
    await expect(atlas.locator('a[href="https://news.ycombinator.com/shownew"]')).toBeVisible();
    await expect(atlas.locator('a[href="https://www.producthunt.com/leaderboard"]')).toBeVisible();
    if (process.env.SPARKHUB_PREVIEW_SCREENSHOTS === "1") {
      await atlas.getByRole("heading", { name: "Show HN New" }).scrollIntoViewIfNeeded();
      await page.screenshot({ path: info.outputPath(`sparkhub-${width}-discovery.png`) });
    }
    const search = page.getByRole("textbox", { name: "全馆检索", exact: true });
    const curations = page.locator("#daily-curations");
    await search.fill("可编辑蒙版");
    await expect(curations.getByRole("heading", { name: /bg-be-gone/ })).toBeVisible();
    await expect(curations.getByRole("link", { name: /原始版本说明/ })).toHaveAttribute(
      "href", "https://github.com/cristeigabriela/bg-be-gone/releases/tag/v1.2.0",
    );
    await search.fill("Episode");
    const card = curations.locator("article").filter({ has: page.getByRole("heading", { name: /^Episode/ }) });
    await expect(card.getByRole("link", { name: /官方产品演示/ })).toHaveAttribute("href", "https://www.useepisode.com/");
    await expect(card.locator("time")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}

for (const width of [1280, 390]) {
  test(`browse Product Hunt and Show HN collections at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 667 });
    for (const collection of [
      {
        name: "Product Hunt 每日榜", sourceId: "product-hunt-daily",
        products: ["Episode", "Spike Notes", "desigma", "Magic Patterns", "Kodo"], slug: "episode-landing-page-experiments",
        discussion: "https://www.producthunt.com/products/episode-2",
      },
      {
        name: "Show HN New", sourceId: "show-hn",
        products: ["bg-be-gone"], slug: "bg-be-gone",
        discussion: "https://news.ycombinator.com/item?id=50711166",
      },
    ]) {
      const sourcePath = `/sources/${collection.sourceId}`;
      const productPath = `/products/${collection.slug}`;
      const name = collection.products[0];
      await page.goto("/");
      await page.getByRole("textbox", { name: "全馆检索", exact: true }).fill(collection.name);
      const sourceLink = page.locator("#sources").getByRole("link", { name: new RegExp(collection.name) });
      await sourceLink.click();
      await expect(page).toHaveURL(sourcePath);
      for (const product of collection.products) await expect(page.getByRole("heading", { level: 3, name: product, exact: true })).toBeVisible();
      await page.getByRole("link", { name: new RegExp(name) }).click();
      await expect(page).toHaveURL(productPath);
      await page.reload();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
      await expect(page.getByRole("link", { name: /查看发布讨论/ })).toHaveAttribute("href", collection.discussion);
      await page.getByRole("button", { name: `收藏 ${name}`, exact: true }).click();
      await page.getByRole("link", { name: new RegExp(`← ${collection.name}`) }).click();
      await expect(page.locator(`a[href="${productPath}"]`)).toBeInViewport();
      await page.getByTitle("打开我的策展画夹").click();
      await page.getByRole("dialog").locator(`a[href="${productPath}"]`).click();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
      await page.getByRole("link", { name: "SparkHub", exact: true }).click();
      await page.getByRole("textbox", { name: "全馆检索", exact: true }).fill(name);
      await expect(page.locator("#daily-curations").getByRole("link", { name: new RegExp(`^${name}`) })).toHaveAttribute("href", productPath);
      await page.getByRole("textbox", { name: "全馆检索", exact: true }).fill("");
    }
  });
}

for (const width of [1280, 390]) {
  test(`V2EX discovery leads to searchable and bookmarkable product evidence at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    const atlas = page.locator("#sources");
    await atlas.getByRole("button", { name: /新品与原型发现/ }).click();
    await expect(atlas.getByRole("heading", { name: "V2EX · 分享创造" })).toBeVisible();
    await expect(atlas.locator('a[href="https://www.v2ex.com/go/create"]')).toBeVisible();
    const search = page.getByRole("textbox", { name: "全馆检索", exact: true });
    const curations = page.locator("#daily-curations");
    await search.fill("人工复核");
    const paper = curations.locator("article").filter({ has: page.getByRole("heading", { name: /^PaperLens/ }) });
    await expect(paper.getByRole("link", { name: /作者原帖/ })).toHaveAttribute("href", "https://www.v2ex.com/t/1260950");
    await expect(paper.locator("time")).toHaveCount(0);
    const bookmark = paper.getByRole("button", { name: /^收藏 PaperLens/ });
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
    await chooseEditionTag(page, "人工复核");
    await page.getByRole("link", { name: "Dear Little Me" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Dear Little Me" })).toBeVisible();
    await expect(page.getByRole("link", { name: /查看原项目/ })).toHaveAttribute("href", "https://developers.tripo3d.ai/zh/showcase/dear-little-me");
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(page.getByRole("button", { name: "人工复核", exact: true })).toHaveAttribute("aria-pressed", "true");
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
    await expect(page.locator("main h3")).toHaveText(["Day One", "Daylio", "RedNotebook", "Joplin", "QOwnNotes"]);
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

test("Spike search opens brainstorming references and finds posts by title", async ({ page }) => {
  const search = page.getByRole("textbox", { name: "全馆检索", exact: true });
  await search.fill("Spike 和相关帖子");
  await expect(page.locator("#daily-curations h3")).toHaveCount(5);
  await search.press("Enter");
  await expect(page).toHaveURL("/topics/brainstorming");
  await expect(page.locator("h3")).toHaveText(["FigJam", "Milanote", "Spike Notes", "Kinopio", "Excalidraw"]);
  await expect(page.getByRole("link", { name: /Collaborating with Notes/ })).toHaveAttribute("href", "https://www.spikenow.com/help/collaborating-with-notes/");
  await page.goto("/?q=Hello%20Kinopio");
  const match = page.locator("#daily-curations article");
  await expect(match).toHaveCount(1);
  await expect(match.getByRole("link", { name: /读原文/ })).toHaveAttribute("href", "https://pketh.org/hello-kinopio.html");
});

for (const width of [390, 1280]) {
  test(`edition Feed retains the search when returning from a project at ${width}px`, async ({ page }) => {
    await page.setViewportSize({width, height: 844});
    await page.locator("#hackathons").getByRole("link", {name: /东京黑客松/}).click();
    await expect(page).toHaveURL("/hackathons/ai-companion-tokyo-2026/feed");
    await expect(page.getByRole("heading", {name:"作品 Feed"})).toBeVisible();
    await page.getByRole("searchbox").fill("Tomodesk");
    await page.getByRole("link", {name:"Tomodesk"}).click();
    await page.getByRole("link", {name:/返回赛事作品/}).click();
    await expect(page).toHaveURL(/\/feed\?q=Tomodesk$/);
    await expect(page.getByRole("status")).toContainText("显示 1");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}

test("edition media comes from the product and text-only works reserve no cover", async ({ page }) => {
  await page.goto("/hackathons/ai-companion-tokyo-2026/feed");
  const list = page.locator("article");
  const nihongo = list.filter({ has: page.getByRole("heading", { name: "Nihongo Quest" }) });
  await expect(nihongo.locator("img,iframe")).toHaveCount(0);
  await expect(nihongo.getByRole("link", { name: /看原始演示/ })).toHaveAttribute("href", "https://nihongo-quest-six.vercel.app/");
  await expect(list.locator("iframe")).toHaveAttribute("src", "https://www.youtube-nocookie.com/embed/VEXvCPopaLM");
  await page.goto("/hackathons/huskyhack-toronto-2026/feed");
  await expect(page.locator("article img")).toHaveAttribute("src", "/project-previews/otaghdb.webp");
  await page.getByRole("link", { name: "OtaghDB" }).click();
  await expect(page.getByRole("link", { name: "放大 OtaghDB 截图" })).toHaveAttribute("href", "/project-previews/otaghdb.webp");
  await expect(page.getByRole("link", { name: /授权说明/ })).toHaveAttribute("href", /otaghdb.*LICENSE/);
});

test("discover a researched app screen from the catalog and reopen it from bookmarks", async ({ page }) => {
  await page.goto("/catalog");
  await page.getByText(/按设计需求浏览/).click();
  await page.getByRole("navigation", { name: "设计参考专题" }).getByRole("link", { name: /习惯与每日打卡/ }).click();
  await expect(page.getByRole("heading", { level: 3 })).toHaveText(["Loop Habit Tracker", "Streaks", "Habitica"]);
  await page.getByRole("link", { name: "Loop Habit Tracker", exact: true }).click();
  await expect(page.getByRole("link", { name: "放大 Loop Habit Tracker 官方截图" })).toBeVisible();
  await page.getByRole("button", { name: "收藏 Loop Habit Tracker", exact: true }).click();
  await page.getByTitle("打开我的策展画夹").click();
  await expect(page.getByRole("dialog").locator('a[href="/products/loop-habits"]')).toBeVisible();
});

for (const width of [1280, 390]) {
  test(`Paris entries preserve award filters and original demo access at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.locator("#hackathons").getByRole("link", { name: /Physical AI Builders Day/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: /Physical AI Builders Day/ })).toBeVisible();
    await expect(page.getByText("DuckFightClub 赛道 · 获奖", { exact: true })).toBeVisible();
    await page.getByLabel("仅看已核实获奖").check();
    await chooseEditionTag(page, "人工复核");
    await page.getByRole("link", { name: "Firewatch", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Firewatch" })).toBeVisible();
    await expect(page.getByRole("link", { name: /打开原始演示/ })).toHaveAttribute("href", /loom.com\/share\/c9a5443535414beaa35c85d87f5f97f8$/);
    await expect(page.getByRole("link", { name: /核对官方奖项/ })).toHaveAttribute("href", /h_14jiVuBIOdE\/results$/);
    if (process.env.SPARKHUB_PREVIEW_SCREENSHOTS === "1") {
      await page.screenshot({ path: info.outputPath(`sparkhub-${width}-paris.png`) });
    }
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(page.getByRole("button", { name: "人工复核", exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByLabel("仅看已核实获奖")).toBeChecked();
    await expect(page.getByRole("status")).toContainText("显示 1 / 收录 3 件");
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

for (const width of [1280, 390]) {
  test(`GIVE distinguishes its author demo from a public editor at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.getByRole("textbox", { name: "全馆检索", exact: true }).fill("GIVE");
    const card = page.locator("#daily-curations article").filter({ hasText: "GIVE：" });
    await expect(card).toHaveCount(1);
    await expect(card.locator("time")).toHaveAttribute("datetime", "2026-12-03");
    await expect(card.getByRole("link", { name: /作者论文与前后对比/ })).toHaveAttribute("href", "https://geometry-instructed-video-editing.github.io/give/");
    await expect(card).toContainText("未核实可公开操作的编辑器");
    const favorite = card.getByRole("button", { name: /^收藏 GIVE/ });
    await favorite.click();
    await expect(favorite).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(favorite).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    if (process.env.SPARKHUB_PREVIEW_SCREENSHOTS === "1") {
      await card.screenshot({ path: info.outputPath(`sparkhub-${width}-give.png`) });
    }
  });
}

for (const width of [1280, 390]) {
  test(`CanvasComposer distinguishes canvas inputs from flattened output at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.getByRole("textbox", { name: "全馆检索", exact: true }).fill("CanvasComposer");
    const card = page.locator("#daily-curations article").filter({ hasText: "CanvasComposer：" });
    await expect(card).toHaveCount(1);
    await expect(card.locator("time")).toHaveAttribute("datetime", "2026-12-04");
    await expect(card.getByRole("link", { name: /作者讲稿与演示/ })).toHaveAttribute("href", "https://guochengqian.github.io/talks/canvascomposer/");
    await expect(card).toContainText("不是可再次编辑的分层文件");
    const favorite = card.getByRole("button", { name: /^收藏 CanvasComposer/ });
    await favorite.click();
    await expect(favorite).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(favorite).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    if (process.env.SPARKHUB_PREVIEW_SCREENSHOTS === "1") {
      await card.screenshot({ path: info.outputPath(`sparkhub-${width}-canvascomposer.png`) });
    }
  });
}
