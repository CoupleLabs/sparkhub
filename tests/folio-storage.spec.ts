import { expect, test } from "@playwright/test";

test("a failed storage write during import keeps the previous folio on disk and in memory", async ({ page }) => {
  await page.goto("/catalog?q=bg-be-gone&view=gallery");
  const daily = page.locator("#daily-curations");
  const image = daily.getByRole("img", { name: /bg-be-gone 单图界面/ });
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(daily.getByRole("link", { name: /许可说明/ })).toHaveAttribute("href", /bg-be-gone\/blob\/[a-f0-9]{40}\/LICENSE$/);
  const button = daily.getByRole("button", { name: /^收藏 bg-be-gone/ });
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await page.getByTitle("打开我的策展画夹").click();
  const dialog = page.getByRole("dialog");
  const key = "sparkhub:curatorial-folio";
  const old = await page.evaluate(key => {
    const before = localStorage.getItem(key);
    Storage.prototype.setItem = () => { throw new DOMException("Quota exceeded", "QuotaExceededError"); };
    return before;
  }, key);
  page.once("dialog", prompt => prompt.accept());
  await dialog.locator('input[type="file"]').setInputFiles({
    name: "restore.json", mimeType: "application/json", buffer: Buffer.from('["mobbin"]'),
  });
  await expect(dialog.getByRole("alert")).toContainText("写入");
  await expect(dialog.getByRole("heading", { name: /^bg-be-gone/ })).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(old);
});

test("removing an annotated bookmark from the catalog requires confirmation", async ({ page }) => {
  await page.goto("/catalog?q=givemotion");
  const key = "sparkhub:curatorial-folio";
  const backup = JSON.stringify({
    format: "sparkhub-folio", version: 1,
    entries: [{ id: "givemotion-render-parts", savedAt: null, note: "PRIVATE-FOLIO-CHECK", folders: ["提案"], tags: [] }],
  });
  await page.evaluate(([name, json]) => localStorage.setItem(name, json), [key, backup]);
  await page.reload();
  const button = page.getByRole("button", { name: /^收藏 givemotion/ });
  await expect(button).toHaveAttribute("aria-pressed", "true");
  page.once("dialog", prompt => prompt.dismiss());
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(name => localStorage.getItem(name), key)).toBe(backup);
  page.once("dialog", prompt => prompt.accept());
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "false");
});
