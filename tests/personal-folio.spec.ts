import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const prefix = process.env.SPARKHUB_TEST_PREFIX || "";
const featured = "FinTech 秩序感资产叙事仪表盘";
const note = "对照注册流程，梳理首屏层级";
const storageKey = "sparkhub:curatorial-folio";

async function restore(page: Page, name: string, buffer: Buffer, confirm = true) {
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("dialog").getByRole("button", { name: "导入 JSON" }).click();
  const decision = page.waitForEvent("dialog").then(async prompt => {
    const message = prompt.message();
    if (confirm) await prompt.accept();
    else await prompt.dismiss();
    return message;
  });
  await (await chooser).setFiles({ name, mimeType: "application/json", buffer });
  expect(await decision).toContain("替换当前全部收藏");
}

for (const width of [390, 1280]) {
  test(`personal notes, folders and backup round-trip at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 667 : 900 });
    await page.goto(prefix + "/");
    await page.getByRole("button", { name: `收藏 ${featured}`, exact: true }).click();
    await page.locator("#sources").getByRole("button", { name: "收藏 Mobbin", exact: true }).click();
    const opener = page.getByTitle("打开我的策展画夹");
    await expect(opener).toContainText("2");
    await opener.click();

    const dialog = page.getByRole("dialog");
    const cards = dialog.getByRole("article");
    const source = dialog.getByRole("article", { name: "Mobbin" });
    await expect(cards.first()).toHaveAccessibleName("Mobbin");
    await expect(source.locator("time")).toHaveAttribute("datetime", /T\d\d:\d\d:/);
    await source.getByRole("button", { name: /备注与分组/ }).click();
    await expect(source).toContainText("可以迁移的原则");
    const textarea = source.getByLabel("个人备注");
    await expect(textarea).toBeFocused();
    await textarea.fill(note);
    const folderInput = source.getByLabel("项目收藏夹", { exact: true });
    await folderInput.fill("注册改版");
    await folderInput.press("Enter");
    await folderInput.fill("移动端");
    await source.getByRole("button", { name: "添加项目收藏夹" }).click();
    await source.getByLabel("个人标签", { exact: true }).fill("下周讨论");
    const save = source.getByRole("button", { name: "保存整理" });
    await save.scrollIntoViewIfNeeded();
    await expect(save).toBeInViewport();
    await expect(dialog.getByRole("button", { name: "关闭画夹" })).toBeInViewport();
    expect(await source.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await save.click();
    await expect(source).toContainText(note);
    await expect(source).toContainText("个人 · #下周讨论");

    const folders = dialog.getByLabel("按收藏夹筛选");
    const tags = dialog.getByLabel("按个人标签筛选");
    await folders.selectOption("移动端");
    await expect(cards).toHaveCount(1);
    await tags.selectOption("下周讨论");
    await folders.selectOption("");
    await expect(cards).toHaveCount(1);
    await expect(source).toBeVisible();

    // Both downloads must contain the hidden item too.
    const md = page.waitForEvent("download");
    await dialog.getByRole("button", { name: /导出策展笔记/ }).click();
    const markdown = await readFile(await (await md).path(), "utf8");
    expect(markdown).toContain(featured);
    expect(markdown).toContain(`**个人备注**：${note}`);
    expect(markdown).toContain("注册改版、移动端");
    expect(markdown).toContain("下周讨论");
    const download = page.waitForEvent("download");
    await dialog.getByRole("button", { name: "导出 JSON 备份" }).click();
    const file = await download;
    expect(file.suggestedFilename()).toMatch(/^sparkhub-folio-backup-\d+\.json$/);
    const backup = await readFile(await file.path());
    const data = JSON.parse(backup.toString());
    expect(data.version).toBe(1);
    expect(data.entries).toHaveLength(2);
    expect(data.entries[0]).toMatchObject({ id: "mobbin", note, folders: ["注册改版", "移动端"], tags: ["下周讨论"] });

    await source.getByRole("button", { name: "编辑备注与分组" }).click();
    await textarea.fill("只留移动端参考");
    await source.getByRole("button", { name: "从收藏夹「注册改版」移除" }).click();
    await save.click();
    await expect(source).not.toContainText("注册改版");
    await expect(source).toContainText("移动端");
    await expect(dialog).toContainText("我的典藏画夹 [2]");

    const before = await page.evaluate(key => localStorage.getItem(key), storageKey);
    const invalid = { ...data, entries: [data.entries[0], { ...data.entries[1], tags: 1 }] };
    await restore(page, `invalid-${width}.json`, Buffer.from(JSON.stringify(invalid)));
    await expect(dialog.getByRole("alert")).toContainText("导入失败");
    expect(await page.evaluate(key => localStorage.getItem(key), storageKey)).toBe(before);
    await page.reload();
    await opener.click();
    await expect(source).toContainText("只留移动端参考");
    await expect(source).not.toContainText("注册改版");
    await expect(source).toContainText("移动端");
    await restore(page, file.suggestedFilename(), backup, false);
    await expect(source).toContainText("只留移动端参考");
    page.once("dialog", prompt => prompt.accept());
    await dialog.getByRole("button", { name: "清空典藏" }).click();
    await expect(cards).toHaveCount(0);
    await restore(page, file.suggestedFilename(), backup);
    await expect(dialog.getByRole("status")).toContainText("已导入");
    await page.reload();
    await opener.click();
    await expect(cards).toHaveCount(2);
    await expect(cards.first()).toHaveAccessibleName("Mobbin");
    await expect(source.locator("time")).toHaveAttribute("datetime", data.entries[0].savedAt);
    await folders.selectOption("注册改版");
    await tags.selectOption("下周讨论");
    await expect(source).toContainText(note);
    await expect(source).toContainText("移动端");
    await page.keyboard.press("Escape");
    await expect(opener).toBeFocused();
  });
}

test("storage failure warns before reload and still permits JSON backup", async ({ page }) => {
  await page.goto(prefix + "/");
  await page.evaluate(key => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key) throw new DOMException("Storage full", "QuotaExceededError");
      original.call(this, name, value);
    };
  }, storageKey);
  await page.getByRole("button", { name: `收藏 ${featured}`, exact: true }).click();
  await page.getByTitle("打开我的策展画夹").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("alert")).toContainText("刷新后更改会丢失");
  const download = page.waitForEvent("download");
  await dialog.getByRole("button", { name: "导出 JSON 备份" }).click();
  const data = JSON.parse(await readFile(await (await download).path(), "utf8"));
  expect(data.entries).toHaveLength(1);
});
