import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const prefix = process.env.SPARKHUB_TEST_PREFIX || "";
const projectPath = "/hackathons/vexohacks-2026/projects/veil";

for (const width of [390, 1280]) {
  test(`Veil shares one bookmark across both catalog entries at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(prefix + "/catalog?q=Veil");
    const daily = page.locator("#daily-curations").getByRole("button", { name: /^收藏 Veil/ });
    const project = page.locator("#hackathons").getByRole("button", { name: "收藏 Veil", exact: true });
    await expect(project).toHaveAttribute("aria-pressed", "false");
    await daily.click();
    await expect(project).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(daily).toHaveAttribute("aria-pressed", "true");
    await expect(project).toHaveAttribute("aria-pressed", "true");

    await page.getByTitle("打开我的策展画夹").click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("我的典藏画夹 [1]");
    const download = page.waitForEvent("download");
    await dialog.getByRole("button", { name: /导出策展笔记/ }).click();
    const file = await download;
    const markdown = await readFile(await file.path(), "utf8");
    expect(markdown.match(/^### /gm)).toHaveLength(1);
    expect(markdown).toContain(projectPath);
    expect(markdown).toContain("https://devpost.com/software/veil-6nywez");
    await page.keyboard.press("Escape");

    await project.click();
    await expect(daily).toHaveAttribute("aria-pressed", "false");
    await project.click();
    await expect(daily).toHaveAttribute("aria-pressed", "true");
    await daily.click();
    await expect(project).toHaveAttribute("aria-pressed", "false");
  });
}

test("old double bookmarks merge without rewriting storage until the next change", async ({ page }) => {
  await page.goto(prefix + "/catalog");
  const key = "sparkhub:curatorial-folio";
  const old = JSON.stringify(["veil-vexohacks-prototype", projectPath, "mobbin"]);
  await page.evaluate(([key, old]) => localStorage.setItem(key, old), [key, old]);
  await page.goto(prefix + "/catalog?q=Veil&fav=1");
  const daily = page.locator("#daily-curations");
  await expect(daily.getByRole("button", { name: /^收藏 Veil/ })).toHaveAttribute("aria-pressed", "true");
  await daily.getByRole("link", { name: /^Veil/ }).click();
  const bookmark = page.getByRole("button", { name: "收藏 Veil", exact: true });
  await expect(bookmark).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(old);
  await bookmark.click();
  await expect(bookmark).toHaveAttribute("aria-pressed", "false");
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe('["mobbin"]');
  await page.getByRole("link", { name: /返回全馆检索/ }).click();
  await expect(page).toHaveURL(/catalog\?q=Veil&fav=1#daily-curations$/);
  await expect(daily.getByRole("button", { name: /^收藏 Veil/ })).toHaveCount(0);
});
