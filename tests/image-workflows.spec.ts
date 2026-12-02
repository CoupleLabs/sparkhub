import { expect, test } from "@playwright/test";

const cases = [
  { name: "PixelToKB", id: "pixeltokb-file-size-check", source: "v2ex-share-creation", outlet: /V2EX/, evidence: /阅读处理说明/, url: "https://www.pixeltokb.com/how-it-works/", detail: "20,000 字节" },
  { name: "Cull", id: "cull-xmp-handoff", source: "github-projects", outlet: /GitHub 开源项目/, evidence: /阅读版本化交接说明/, url: "https://raw.githubusercontent.com/jshph/cull/ba20171562c118d76030f9d3c44f6aece437a929/README.md", detail: "Classic 插件未在实际 Classic 安装中测试" },
];

for (const width of [390, 1280]) {
  test(`image delivery cases connect topic, sources, search and saved items at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 844 });
    const compare = "/topics/image-workflows";
    for (const item of cases) {
      await page.goto(compare);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("图像与文档处理");
      await page.getByRole("link", { name: item.name, exact: true }).click();
      await expect(page).toHaveURL(`/products/${item.id}`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(item.name);
      await expect(page.getByRole("link", { name: item.evidence })).toHaveAttribute("href", item.url);
      await expect(page.locator("article")).toContainText(item.detail);
      await page.getByRole("button", { name: `收藏 ${item.name}`, exact: true }).click();
      await page.reload();
      await expect(page.getByRole("button", { name: `收藏 ${item.name}`, exact: true })).toHaveAttribute("aria-pressed", "true");
      await page.getByRole("link", { name: item.outlet }).first().click();
      await expect(page).toHaveURL(`/sources/${item.source}#${item.id}`);
      await expect(page.getByRole("link", { name: new RegExp(item.name) })).toBeInViewport();
      await page.goto(`/?q=${encodeURIComponent(item.name)}`);
      await page.locator("#daily-curations").getByRole("heading", { name: new RegExp("^" + item.name + "：") }).getByRole("link").click();
      await expect(page).toHaveURL(`/products/${item.id}`);
      await page.goBack();
      await expect(page).toHaveURL(new RegExp("q=" + item.name));
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    }
    if (process.env.SPARKHUB_PREVIEW_SCREENSHOTS === "1") {
      await page.goto(compare);
      await page.screenshot({ path: info.outputPath(`image-workflows-${width}.png`), fullPage: true });
    }
  });
}
