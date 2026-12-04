import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const path = "/curations/siggraph-asia-2026-canvascomposer";
const canonical = "https://couplelabs.github.io/sparkhub" + path;
const prefix = process.env.SPARKHUB_TEST_PREFIX || "";
const heading = /^CanvasComposer：/;

for (const width of [390, 1280]) {
  test(`conference detail preserves navigation and shares a clean link at ${width}px`, async ({ page, context, baseURL }) => {
    await page.setViewportSize({ width, height: 844 });
    await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(baseURL!).origin });
    const entry = prefix + "/catalog?q=CanvasComposer&daily=event&view=compact#daily-curations";
    await page.goto(entry);
    await page.locator("#daily-curations").getByRole("heading", { name: heading }).getByRole("link").click();
    await expect(page).toHaveURL(new RegExp(path + "\\?"));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("CanvasComposer");
    await expect(page.locator("article")).toContainText("先摆好每个人的位置，再生成合照");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
    await expect(page.getByRole("link", { name: /作者讲稿与演示/ })).toHaveAttribute("href", "https://guochengqian.github.io/talks/canvascomposer/");
    await expect(page.getByRole("link", { name: /大会官方排期/ })).toHaveAttribute("href", /papers_1303/);
    await expect(page.locator("time")).toHaveAttribute("datetime", "2026-12-04");
    await expect(page.locator("article")).toContainText("不是大会回放");
    await page.getByRole("button", { name: "复制详情链接" }).click();
    await expect(page.getByRole("status")).toContainText("链接已复制");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(canonical);
    const bookmark = page.getByRole("button", { name: /^收藏 CanvasComposer/ });
    await bookmark.click();
    await page.reload();
    await expect(bookmark).toHaveAttribute("aria-pressed", "true");
    await page.getByTitle("打开我的策展画夹").click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("link", { name: /阅读详情|站内详情|作品详情|查看详情/ })).toHaveAttribute("href", prefix + path);
    const downloadEvent = page.waitForEvent("download");
    await dialog.getByRole("button", { name: /导出策展笔记/ }).click();
    const download = await downloadEvent;
    expect(await readFile((await download.path())!, "utf8")).toContain(canonical);
    await page.keyboard.press("Escape");
    await page.getByRole("link", { name: /返回每日漫游/ }).click();
    await expect(page).toHaveURL(entry.replace("&daily=event&view=compact", "&view=compact&daily=event"));
    await expect(page.locator("#daily-curations").getByRole("heading", { name: heading })).toBeVisible();
    await page.goto(prefix + path + "?from=https%3A%2F%2Fexample.org&wing=invalid");
    const fallback = page.getByRole("link", { name: /返回每日漫游/ });
    await expect(fallback).toHaveAttribute("href", new RegExp("^" + prefix + (prefix ? "/?" : "/") + "#daily-curations$"));
    await fallback.click();
    await expect(page).toHaveURL(new RegExp(prefix + "/?#daily-curations$"));
    await expect(page.locator("#daily-curations")).toBeVisible();
    if (width === 390) {
      await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("denied")) } }));
      await page.goto(prefix + path);
      await page.getByRole("button", { name: "复制详情链接" }).click();
      await expect(page.getByRole("status")).toContainText("无法自动复制");
      await expect(page.getByRole("textbox", { name: "详情链接" })).toHaveValue(canonical);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}
