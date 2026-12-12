import { expect, test } from "@playwright/test";
import { editionFilterQuery, filterProjectSummaries } from "@/lib/project-index";
import vexohacks from "@/content/hackathon-projects/vexohacks-2026.json";

test("edition helpers intersect exact tags, keywords across fields and verified awards", () => {
  const slugs = (query: string, tags: string | readonly string[], awards = false) =>
    filterProjectSummaries(vexohacks.projects, query, tags, awards).map(project => project.slug);
  expect(slugs("", "隐私设计")).toEqual(["veil", "x1"]);
  expect(slugs("", ["隐私设计", "语音交互"])).toEqual(["veil"]);
  expect(slugs("", ["多模态", "隐私设计"])).toEqual(["x1"]);
  expect(slugs("", ["多模态", "隐私设计"], true)).toEqual([]);
  expect(slugs("DEEPGRAM 车牌 Veil", ["语音交互", "隐私设计"], true)).toEqual(["veil"]);
  expect(slugs("Veil", ["隐私"])).toEqual([]);
  expect(slugs("Watcher", ["语音交互", "隐私设计"])).toEqual([]);
});

test("edition helpers encode each distinct tag once and preserve raw input and legacy links", () => {
  const query = "  AI + 视频  ";
  const params = new URLSearchParams(editionFilterQuery(query, ["端侧 AI", "", "C++", "端侧 AI"], true));
  expect(params.get("q")).toBe(query);
  expect(params.getAll("tag")).toEqual(["端侧 AI", "C++"]);
  expect(params.get("award")).toBe("1");
  expect(editionFilterQuery("", "端侧 AI", false)).toBe(editionFilterQuery("", ["端侧 AI"], false));
  expect(editionFilterQuery("", [], false)).toBe("");
});

for (const width of [1280, 390]) {
  test(`edition tags persist through reload, next project and return at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("hackathons/vexohacks-2026/feed?tag=未知&tag=隐私设计&tag=&tag=隐私设计&tag=语音");
    const group = page.getByRole("group", { name: "按标签筛选作品" });
    const tag = (name: string) => group.getByRole("button", { name, exact: true });
    const search = page.getByRole("searchbox", { name: "搜索本届作品" });
    const awards = page.getByRole("checkbox", { name: "仅看已核实获奖" });
    const count = page.getByRole("status");
    const query = " vEiL  车牌 ";
    await expect(count).toContainText("显示 2 / 收录 6 件");
    await expect(tag("隐私设计")).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "#语音交互", exact: true }).click();
    await expect(count).toContainText("显示 1 / 收录 6 件");
    await search.fill(query);
    await awards.check();
    await page.reload();
    await expect(search).toHaveValue(query);
    await expect(tag("语音交互")).toHaveAttribute("aria-pressed", "true");
    await expect(tag("隐私设计")).toHaveAttribute("aria-pressed", "true");
    await expect(tag("全部作品")).toHaveAttribute("aria-pressed", "false");
    await page.getByRole("link", { name: "Veil", exact: true }).click();
    await expect(page).toHaveURL(/projects\/veil\?/);
    const state = new URL(page.url()).searchParams;
    expect(state.getAll("tag")).toEqual(["隐私设计", "语音交互"]);
    expect(state.get("q")).toBe(query);
    expect(state.get("award")).toBe("1");
    const next = page.getByRole("link", { name: /下一件 · Vocari/ });
    await expect(next).toHaveAttribute("href", /tag=.*&tag=.*&award=1/);
    await next.click();
    await expect(page).toHaveURL(/projects\/vocari\?/);
    await page.getByRole("link", { name: /返回赛事作品/ }).click();
    await expect(search).toHaveValue(query);
    await expect(awards).toBeChecked();
    await expect(count).toContainText("显示 1 / 收录 6 件");
    await expect(tag("隐私设计")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("button", { name: "#语音交互", exact: true })).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);

    await tag("语音交互").click();
    expect(new URL(page.url()).searchParams.getAll("tag")).toEqual(["隐私设计"]);
    await tag("全部作品").click();
    await expect(search).toHaveValue(query);
    await expect(awards).toBeChecked();
    await group.getByRole("button", { name: "清空筛选" }).click();
    await expect(page).toHaveURL(/\/feed$/);
    await expect(count).toContainText("显示 6 / 收录 6 件");
  });
}

test("detail tag links extend the current filters and an empty intersection can be reset", async ({ page }) => {
  await page.goto("hackathons/gemma-hardware-hackathon-2026/projects/djemma?q=Android&tag=端侧+AI&award=1");
  const music = page.getByRole("link", { name: "#音乐工具" });
  await expect(music).toHaveAttribute("href", /tag=.*&tag=.*&award=1/);
  await music.click();
  await expect(page).toHaveURL(/\/feed\?/);
  expect(new URL(page.url()).searchParams.getAll("tag")).toEqual(["端侧 AI", "音乐工具"]);
  await expect(page.getByRole("searchbox")).toHaveValue("Android");
  await expect(page.getByRole("checkbox", { name: "仅看已核实获奖" })).toBeChecked();
  const group = page.getByRole("group", { name: "按标签筛选作品" });
  await expect(group.getByRole("button", { name: "音乐工具" })).toHaveAttribute("aria-pressed", "true");
  await group.getByRole("button", { name: "语音交互" }).click();
  await expect(page.getByRole("status")).toContainText("显示 0 / 收录 6 件");
  await page.getByRole("button", { name: /清空筛选/ }).click();
  await expect(page).toHaveURL(/\/feed$/);
  await expect(page.getByRole("status")).toContainText("显示 6 / 收录 6 件");
});
