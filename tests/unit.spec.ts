import { createJiti } from "jiti";
import { curationDetailPath, publishedCurations } from "@/lib/curation-details";
import { bookmarkId } from "@/lib/curation-targets";
import { backupJson, editEntry, newEntry, readEntries } from "@/lib/folio-state";
import { findProductTopic, productTopics } from "@/lib/product-topics";
import { matchesKeywords } from "@/lib/search-query";
import { homeCompetitionEditions, projectPath } from "@/lib/project-index";
import { projectEditions, projectEditionSummaries, searchableProjects } from "@/lib/project-catalog";
import { editionFilterQuery, filterProjectSummaries, relatedProjects, splitCompetitionEditions } from "@/lib/project-index";
import { test, expect } from "@playwright/test";
import {
  aiContestCards,
  dailyCurations,
  featuredCards,
} from "@/lib/data";
import { allHackathonProducts, hackathonEditions } from "@/lib/hackathons";
import { getProductDetailById } from "@/lib/hackathon-details";
import { inspirationSources } from "@/lib/sources";
import {
  filterAIContestCards,
  filterDailyCurations,
  filterFeaturedCards,
  filterHackathonEditions,
  filterHackathonProducts,
  filterSources,
  parseFilterSearchParams,
  serializeFilterSearchParams,
} from "@/lib/filters";
import {
  buildFolioMarkdown,
  DEFAULT_SITE_URL,
  getFolioItems,
} from "@/lib/folio";
import { parseFolioIds } from "@/lib/useCuratorialFolio";
import {
  aiContestToDossier,
  dailyToDossier,
  hackathonProductToDossier,
  pickRandomDossier,
} from "@/lib/dossier";
import { isCalendarDate, validateCuratorialCatalog, VALID_FOLIO_IDS } from "@/lib/catalog-schema";
import {
  CURATORIAL_GRADIENTS,
  VALID_CURATORIAL_GRADIENTS,
} from "@/lib/palettes";
import {
  buildCanonicalUrl,
  buildHackathonJsonLd,
  buildProductJsonLd,
  buildWebsiteJsonLd,
  SITE_URL,
} from "@/lib/seo";
import { sourceProducts, productSources, sourceProductPath } from "@/lib/source-products";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";

test.describe("related works", () => {
  // Use Next's server-side marker outside its bundler, without changing client resolution.
  const load = createJiti(__filename, { alias: { "server-only": require.resolve("next/dist/compiled/server-only/empty.js") } });
  const { relatedWorks }: typeof import("@/lib/related-works") = load("../src/lib/related-works");
  const figma = (slug: string) => projectPath("figma-make-a-thon-mar-2026", slug);
  const ids = (id: string) => relatedWorks(id).recommendations.map(item => item.id);

  test("the seven projects without shared tags have reviewed matches or an intentional gap", () => {
    const archive = projectPath("ai-creativity-awards-2026", "hallucinations-of-the-unseen");
    const tekton = projectPath("claude-opus-48-build-day-2026", "tekton");
    const moon = projectPath("apple-design-awards-2026", "moonlitt");
    expect(ids(archive)).toContain(tekton);
    expect(ids(tekton)).toContain(archive);
    expect(relatedWorks(tekton).recommendations[0].reason).toContain("来源追溯 / 来源可追溯");
    expect(relatedWorks(moon)).toMatchObject({ recommendations: [], sharedProjects: [] });
    expect(ids(figma("common-thread"))).toEqual(["excalidraw", "figjam-voting", "kinopio"]);
    expect(ids(figma("duet-booth"))).toEqual(["siggraph-asia-2026-canvascomposer"]);
    expect(ids(figma("tokyo"))).toEqual([projectPath("ai-film-frontiers-2026", "but")]);
    expect(ids(figma("reframe-it"))).toEqual(["ultramock"]);
  });

  test("editorial choices precede topics, then specific techniques", () => {
    expect(ids("excalidraw").slice(0, 2)).toEqual([figma("common-thread"), "figjam-voting"]);
    expect(ids("ultramock")[0]).toBe(figma("reframe-it"));
    expect(ids("penpot-inspect")).toEqual(["zeplin-version-diff", "figma-dev-mode", "color-schemer-semantic-tokens"]);
    expect(relatedWorks("penpot-inspect").recommendations[2].reason).toBe("共同手法 · 设计交付");
  });

  test("all routes retain originals and shared-tag destinations with one link per bookmark", () => {
    const veil = projectPath("vexohacks-2026", "veil");
    expect(relatedWorks("veil-vexohacks-prototype")).toEqual(relatedWorks(veil));
    expect(ids(veil)[0]).toBe(projectPath("genai-zurich-2026", "gocalma-redact"));
    const originals = new Map<string, string>();
    for (const item of sourceProducts) originals.set(sourceProductPath(item), item.href);
    for (const item of publishedCurations) originals.set(curationDetailPath(item.id)!, item.href);
    for (const item of searchableProjects) originals.set(item.path, item.sourceUrl);
    for (const id of [...sourceProducts.map(item => item.id), ...publishedCurations.map(item => item.id), ...searchableProjects.map(item => item.path)]) {
      const { recommendations, sharedProjects } = relatedWorks(id);
      const all = [...recommendations, ...sharedProjects];
      const keys = all.map(item => bookmarkId(item.id));
      expect(new Set([bookmarkId(id), ...keys]).size, id).toBe(keys.length + 1);
      expect(all.every(item => item.reason && originals.get(item.path) === item.source), id).toBe(true);
    }
    for (const edition of projectEditions) for (const project of edition.projects) {
      const { recommendations, sharedProjects } = relatedWorks(projectPath(edition.id, project.slug));
      const legacy = relatedProjects(projectEditions, edition.id, project).map(item => projectPath(item.editionId, item.project.slug));
      expect(sharedProjects.map(item => item.path)).toEqual(legacy.filter(path => !recommendations.some(item => item.path === path)));
    }
  });
});

test.describe("Catalog & Folio unit tests", () => {
  test("personal backups round-trip independent folders, unknown legacy dates and recent order", () => {
    const id = "givemotion-render-parts";
    const legacy = readEntries('["mobbin","mobbin"]', VALID_FOLIO_IDS);
    expect(legacy[0].savedAt).toBeNull();
    const original = [...legacy, newEntry(id, "2026-12-12T00:00:00.000Z")];
    const updated = editEntry(original, id, { folders: ["动效", "提案", "动效"], tags: ["取材"], note: "拆解镜头切换" });
    const restored = readEntries(backupJson(updated), VALID_FOLIO_IDS, true);
    expect(restored.map(entry => entry.id)).toEqual([id, "mobbin"]);
    expect(restored[0].folders).toEqual(["动效", "提案"]);
    const next = editEntry(restored, id, { folders: ["提案"] });
    expect(next[0]).toMatchObject({ folders: ["提案"], tags: ["取材"], note: "拆解镜头切换" });
    expect(original[1].note).toBe("");
    const md = buildFolioMarkdown(getFolioItems([id]), "2026-12-12", undefined, next);
    expect(md).toContain("**策展手记**");
    expect(md).toContain("**个人备注**：拆解镜头切换");
    expect(md).toContain("**所属画夹**：提案");
  });

  test("backup validation rejects malformed metadata, stale IDs and ambiguous duplicates", () => {
    const entry = newEntry("mobbin", null);
    for (const input of ["bad json", '{"version":2,"entries":[]}', '["missing"]',
      backupJson([entry, entry]), backupJson([{ ...entry, savedAt: "yesterday" }]),
      backupJson([{ ...entry, note: "x".repeat(2001) }]), backupJson([{ ...entry, tags: [""] }])]) {
      expect(() => readEntries(input, VALID_FOLIO_IDS, true)).toThrow();
    }
  });

  test("validateCuratorialCatalog passes all schema, gradient, URL, and referential integrity checks", () => {
    expect(VALID_CURATORIAL_GRADIENTS.size).toBe(CURATORIAL_GRADIENTS.length);
    expect(validateCuratorialCatalog()).toEqual([]);
  });

  test("VALID_FOLIO_IDS matches the exact set of unique catalog IDs across all 5 wings", () => {
    const catalogIds = [
      ...featuredCards.map((c) => c.id),
      ...dailyCurations.map((d) => d.id),
      ...allHackathonProducts.map((p) => p.id),
      ...aiContestCards.map((a) => a.id),
      ...inspirationSources.map((s) => s.id),
    ];

    expect(new Set(catalogIds).size).toBe(catalogIds.length);
    expect([...VALID_FOLIO_IDS].sort()).toEqual([...catalogIds].sort());
  });

  test("older Product Hunt bookmarks open stable product URLs", () => {
    const saved = getFolioItems(["c10", "c2", "c5", "product-hunt-daily", "show-hn"]);
    expect(Object.fromEntries(saved.map(item => [item.id, item.detailPath]))).toEqual({
      c10: "/products/desigma",
      c2: "/products/magic-patterns",
      c5: "/products/kodo",
      "product-hunt-daily": "/sources/product-hunt-daily",
      "show-hn": "/sources/show-hn",
    });
  });

  test("Veil legacy and project bookmarks resolve to one entry without merging other winners", () => {
    const legacy = "veil-vexohacks-prototype";
    const path = "/hackathons/vexohacks-2026/projects/veil";
    const valid = new Set([...VALID_FOLIO_IDS, ...searchableProjects.map(project => project.path)]);
    for (const saved of [[legacy], [path], [legacy, path], [path, legacy]]) {
      const parsed = parseFolioIds(JSON.stringify(saved), valid);
      expect(parsed).toEqual([path]);
      expect(filterDailyCurations("", "all", true, parsed).map(item => item.id)).toEqual([legacy]);
      const items = getFolioItems(saved, searchableProjects);
      expect(items).toHaveLength(1);
      expect(items[0]).toMatchObject({ id: path, detailPath: path, href: "https://devpost.com/software/veil-6nywez" });
      const markdown = buildFolioMarkdown(items, "2026-12-12");
      expect(markdown).toContain(path);
      expect(markdown).toContain("https://devpost.com/software/veil-6nywez");
    }
    const winners = searchableProjects.filter(p => p.path.startsWith("/hackathons/tipstat-memory-hack-2026/"));
    expect(new Set(winners.map(p => p.sourceUrl)).size).toBe(1);
    expect(getFolioItems(winners.map(p => p.path), winners)).toHaveLength(3);
  });

  test("parseFolioIds filters out unknown stale IDs, non-strings, and duplicates", () => {
    expect(parseFolioIds("not valid json", VALID_FOLIO_IDS)).toEqual([]);
    expect(parseFolioIds('{"not":"an array"}', VALID_FOLIO_IDS)).toEqual([]);

    const raw = JSON.stringify([
      "1",
      "stale-deleted-id-999",
      42,
      null,
      "c13",
      "1",
      "jayu-ai-assistant",
      "mobbin",
    ]);
    const parsed = parseFolioIds(raw, VALID_FOLIO_IDS);
    expect(parsed).toEqual(["1", "c13", "jayu-ai-assistant", "mobbin"]);
    expect(getFolioItems(parsed)).toHaveLength(parsed.length);
  });

  test("buildFolioMarkdown uses canonical site URL and formats all bookmarked items", () => {
    const items = getFolioItems(["1", "jayu-ai-assistant", "mobbin"]);
    expect(items).toHaveLength(3);

    const md = buildFolioMarkdown(items, "2026-11-03");
    expect(md).toContain(DEFAULT_SITE_URL);
    expect(md).not.toContain("https://sparkhub.art");
    expect(md).toContain("导出日期：2026-11-03 | 典藏总量：3 件灵感馆藏");
    expect(md).toContain(items[0].title);
    expect(md).toContain(items[1].title);
    expect(md).toContain(items[2].title);
  });
});

test.describe("URL filter state parser & serializer unit tests", () => {
  test("parseFilterSearchParams accepts valid parameters and rejects invalid cat/source/wing/platform/daily/view", () => {
    const valid = parseFilterSearchParams(
      "?q=WebGL&wing=featured&fav=1&view=compact&daily=product&cat=design-eng&platform=ai&source=core"
    );
    expect(valid).toEqual({
      searchQuery: "WebGL",
      selectedTags: [],
      activeWing: "featured",
      favoritesOnly: true,
      viewMode: "compact",
      dailyCategory: "product",
      activeCategory: "design-eng",
      hackathonPlatform: "ai",
      sourceSection: "core",
    });

    const invalid = parseFilterSearchParams(
      "?wing=unknown&fav=0&view=grid&daily=invalid&cat=nonexistent&platform=vr&source=bogus"
    );
    expect(invalid).toEqual({
      searchQuery: "",
      selectedTags: [],
      activeWing: "all",
      favoritesOnly: false,
      viewMode: "comfort",
      dailyCategory: "all",
      activeCategory: "all",
      hackathonPlatform: "all",
      sourceSection: "all",
    });
  });

  test("repeated tags preserve order and spacing within labels independently of the original query", () => {
    const parsed = parseFilterSearchParams("?q=++GiveMotion++分镜+&tag=AI+++视频&tag=&tag=动效&tag=+ai+视频+&tag=C%2B%2B");
    expect(parsed.searchQuery).toBe("  GiveMotion  分镜 ");
    expect(parsed.selectedTags).toEqual(["AI 视频", "动效", "C++"]);
    const serialized = serializeFilterSearchParams(parsed);
    expect(new URLSearchParams(serialized).getAll("tag")).toEqual(parsed.selectedTags);
    expect(parseFilterSearchParams(serialized)).toEqual(parsed);
  });

  test("serializeFilterSearchParams omits default values and round-trips non-default state", () => {
    const defaults = parseFilterSearchParams("");
    expect(serializeFilterSearchParams(defaults)).toBe("");

    const custom = {
      ...defaults,
      searchQuery: "Rust",
      activeCategory: "design-eng",
      sourceSection: "design-systems" as const,
      favoritesOnly: true,
      viewMode: "compact" as const,
    };
    const serialized = serializeFilterSearchParams(custom);
    expect(parseFilterSearchParams(serialized)).toEqual(custom);
  });
});

test.describe("Filter functions unit tests", () => {
  test("keyword search combines fields, preserves spaced labels and understands build intent", () => {
    expect(matchesKeywords("  ", [])).toBe(true);
    expect(matchesKeywords("我想做一个分镜App", ["分镜工具"])).toBe(true);
    expect(matchesKeywords("我想做一个 动效 分镜 App", ["分镜工具", "动效"])).toBe(true);
    expect(matchesKeywords("  AI   应用 ", ["AI 应用"])).toBe(true);
    expect(matchesKeywords("AI 应用", ["AI 视频"])).toBe(false);
    expect(matchesKeywords("分镜\tGIVEmotion", ["givemotion", "分镜"])).toBe(true);
    expect(matchesKeywords("分镜 缺失", ["分镜", "动效"])).toBe(false);
    for (const query of ["动效 分镜", "分镜 动效"]) {
      expect(filterDailyCurations(query, "all").map(item => item.id)).toContain("givemotion-render-parts");
    }
  });

  test("reading aliases and whole phrases resolve to all four product records", () => {
    const expected = sourceProducts.filter(item => item.topicId === "reading-inboxes").map(item => item.id);
    expect(expected).toHaveLength(4);
    for (const query of ["稍后读", "稍后阅读", "  Read   LATER ", "我想做一个稍后阅读App"]) {
      expect(findProductTopic(query)?.id).toBe("reading-inboxes");
      expect(filterDailyCurations(query, "product").map(item => item.id)).toEqual(expected);
    }
  });

  test("exact tag intersections combine with per-wing fields, categories and favorites", () => {
    const daily = (tags: string[]) =>
      filterDailyCurations("Leonardo 重渲", "website", true, ["givemotion-render-parts"], tags);
    expect(daily(["ai 视频", "动效"])).toHaveLength(1);
    expect(daily(["AI", "动效"])).toHaveLength(0);
    expect(daily(["动效", "Leonardo"])).toHaveLength(0);
    expect(filterFeaturedCards("Zurich Fintech", "web", false, [], ["仪表盘", "金融科技"]).map(c => c.id)).toEqual(["1"]);
    expect(filterFeaturedCards("", "web", false, [], ["仪表盘", "不存在"])).toEqual([]);
    expect(filterAIContestCards("金奖 光影", false, [], ["midjourney", "概念建筑"]).map(c => c.id)).toEqual(["a1"]);
    expect(filterAIContestCards("", false, [], ["Midjourney", "不存在"])).toEqual([]);
    expect(filterSources("Mobbin iOS", "core", false, [], ["真实产品", "组件"]).map(s => s.id)).toEqual(["mobbin"]);
    expect(filterSources("", "core", false, [], ["真实产品", "不存在"])).toEqual([]);
  });

  test("filterDailyCurations handles query trimming, category, and favorites", () => {
    const all = filterDailyCurations("", "all");
    expect(all.length).toBe(dailyCurations.length);

    const byCat = filterDailyCurations("  ", "product");
    expect(byCat.every((item) => item.category === "product")).toBe(true);

    const favOnly = filterDailyCurations("", "all", true, ["c13"]);
    expect(favOnly.map((i) => i.id)).toEqual(["c13"]);
  });

  test("filterFeaturedCards and filterAIContestCards filter by category, query, and favorites", () => {
    const webCards = filterFeaturedCards("", "web");
    expect(webCards.length).toBeGreaterThan(0);
    expect(webCards.every((c) => c.categoryId === "web")).toBe(true);

    const aiFavs = filterAIContestCards("", true, ["a1"]);
    expect(aiFavs.map((a) => a.id)).toEqual(["a1"]);
  });

  test("filterHackathonEditions and filterHackathonProducts respect platform, query, and favoritesOnly", () => {
    const aiProducts = filterHackathonProducts("", "ai");
    expect(aiProducts.length).toBeGreaterThan(0);
    expect(aiProducts.every((p) => p.platformCategory === "ai")).toBe(true);

    const favEditions = filterHackathonEditions(
      "Stanford",
      "all",
      true,
      ["jayu-ai-assistant"]
    );
    expect(favEditions).toHaveLength(0);

    const editionMatch = filterHackathonEditions("Stanford", "all", false, []);
    expect(editionMatch.length).toBeGreaterThan(0);
  });

  test("filterSources supports all, core, section ID, query, and favoritesOnly", () => {
    const core = filterSources("", "core");
    expect(core.length).toBeGreaterThan(0);
    expect(core.every((s) => s.core)).toBe(true);

    const favSource = filterSources("mobbin", "all", true, ["mobbin"]);
    expect(favSource.map((s) => s.id)).toEqual(["mobbin"]);
  });
});

test.describe("Dossier adapter unit tests", () => {
  test("dailyToDossier, hackathonProductToDossier, and aiContestToDossier map fields accurately", () => {
    const daily = dailyToDossier(dailyCurations[0]);
    expect(daily.id).toBe(dailyCurations[0].id);
    expect(daily.catalogNo).toBe(dailyCurations[0].issueNo);

    const hackathon = hackathonProductToDossier(allHackathonProducts[0]);
    expect(hackathon.id).toBe(allHackathonProducts[0].id);
    expect(hackathon.href).toBe(allHackathonProducts[0].officialUrl);

    const ai = aiContestToDossier(aiContestCards[0]);
    expect(ai.id).toBe(aiContestCards[0].id);
    expect(ai.sourceName).toBe("Generative Atelier");
  });

  test("pickRandomDossier deterministically selects across daily and AI wings without legacy hackathons", () => {
    const first = pickRandomDossier(() => 0);
    expect(first.id).toBe(dailyCurations[0].id);

    const last = pickRandomDossier(() => 0.999999);
    expect(last.id).toBe(aiContestCards[aiContestCards.length - 1].id);
  });
});

test.describe("SEO, Sitemap, Robots & JSON-LD unit tests", () => {
  test("buildCanonicalUrl normalizes paths and preserves SITE_URL prefix", () => {
    expect(buildCanonicalUrl("/")).toBe(`${SITE_URL}/`);
    expect(buildCanonicalUrl("/products/jayu-ai-assistant")).toBe(
      `${SITE_URL}/products/jayu-ai-assistant`
    );
    expect(buildCanonicalUrl("hackathons/ethglobal-bangkok-2024")).toBe(
      `${SITE_URL}/hackathons/ethglobal-bangkok-2024`
    );
  });

  test("sitemap() and robots() include all static routes and canonical sitemap reference", () => {
    const entries = sitemap();
    expect(entries).toHaveLength(
      3 + publishedCurations.length + projectEditions.length + hackathonEditions.length + productTopics.length + productSources.length + sourceProducts.length + hackathonEditions.length + allHackathonProducts.length + projectEditions.reduce((sum, item) => sum + (item.kind === "open-call" ? 0 : 1) + item.projects.length, 0)
    );
    expect(entries[0].url).toBe(`${SITE_URL}/`);
    expect(entries.filter(item => item.url === `${SITE_URL}/curations/siggraph-asia-2026-canvascomposer`)).toHaveLength(1);

    const r = robots();
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
    expect(r.host).toBe(SITE_URL);
  });

  test("JSON-LD builders produce valid schema.org objects for home, product, and hackathon pages", () => {
    const webJsonLd = buildWebsiteJsonLd();
    expect(webJsonLd["@type"]).toBe("WebSite");
    expect(webJsonLd.url).toBe(`${SITE_URL}/`);

    const detail = getProductDetailById(allHackathonProducts[0].id);
    expect(detail).toBeDefined();
    const productJsonLd = buildProductJsonLd(detail!);
    expect(productJsonLd["@type"]).toBe("SoftwareApplication");
    expect(productJsonLd.url).toBe(
      `${SITE_URL}/products/${allHackathonProducts[0].id}`
    );

    const hackathonJsonLd = buildHackathonJsonLd(hackathonEditions[0]);
    expect(hackathonJsonLd["@type"]).toBe("CollectionPage");
    expect(hackathonJsonLd.hasPart).toHaveLength(
      hackathonEditions[0].products.length
    );
  });
});


test("curations only show a sourced event date and preserve bookmark compatibility", () => {
  const event = dailyCurations.find(item => item.id === "vexohacks-2026-wearables")!;
  const website = dailyCurations.find(item => item.id === "hoverstates-web-inspiration")!;
  expect(dailyToDossier(event).eventDate).toBe("2026-11-14");
  expect(dailyToDossier(event).eventSource).toBe("https://vexohacks.devpost.com/");
  expect(dailyToDossier(website).eventDate).toBeUndefined();
  expect(dailyCurations.filter(item => item.category !== "event").every(item => !item.eventDate)).toBe(true);
  expect(dailyCurations.every(item => !("dateAdded" in item))).toBe(true);
  expect(isCalendarDate("2024-02-29")).toBe(true);
  expect(isCalendarDate("2026-02-29")).toBe(false);
  expect(isCalendarDate("2026-11-31")).toBe(false);
  expect(parseFolioIds('["c13","hoverstates-web-inspiration"]', VALID_FOLIO_IDS)).toEqual(["c13", "hoverstates-web-inspiration"]);
});

test("edition index separates award types, searches AND terms and returns related project tags", () => {
  const edition = projectEditions.find(entry => entry.id === "vexohacks-2026")!;
  expect(edition.projects).toHaveLength(6);
  expect(filterProjectSummaries(edition.projects, "VEIL 语音", "隐私设计", true).map(p => p.slug)).toEqual(["veil"]);
  expect(filterProjectSummaries(edition.projects, "", "", true).map(p => p.slug)).toEqual(["watcher","veil","vocari","earshot","brightblind"]);
  const bright = edition.projects.find(p => p.slug === "brightblind")!;
  expect(bright.award?.overallRank).toBeUndefined();
  expect(relatedProjects(projectEditions, edition.id, bright)[0].shared).toContain("无障碍");
  expect(new URLSearchParams(editionFilterQuery("Veil", "隐私设计", true)).get("award")).toBe("1");
});

test("photo intake projects link across editions by shared tags without unsupported awards", () => {
  const pairs = [
    ["huskyhack-toronto-2026", "otaghdb", "capy-kondo"],
    ["aie-code-summit-2026", "capy-kondo", "otaghdb"],
  ];
  for (const [editionId, slug, other] of pairs) {
    const edition = projectEditions.find(value => value.id === editionId)!;
    const project = edition.projects.find(value => value.slug === slug)!;
    expect(filterProjectSummaries(edition.projects, "拍照录入", "多物体识别", false).map(value => value.slug)).toEqual([slug]);
    expect(project.award).toBeUndefined();
    if (slug === "otaghdb") expect(project.preview?.path).toBe("/project-previews/otaghdb.webp");
    else expect(project.preview).toBeUndefined();
    const [similar] = relatedProjects(projectEditions, editionId, project);
    expect(similar.project.slug).toBe(other);
    expect(similar.shared).toEqual(["拍照录入", "多物体识别", "图像分割"]);
  }
});

test("year scan records are unique and award results are separate from project releases", () => {
  const dates = projectEditions.filter(e => e.dateBasis === "results");
  expect(dates.map(e => e.id)).toEqual(["impossible-film-festival-2026", "fairground-animation-imagination-2026", "eos-melbourne-2026", "ai-creativity-awards-2026", "claude-opus-48-build-day-2026", "apple-design-awards-2026", "firefly-ai-fashion-lab-2026"]);
  expect(new Set(projectEditions.map(e => e.id)).size).toBe(projectEditions.length);
  const linksByPath = new Map<string, { editionId: string; awards: Set<string | null> }>();
  const allProjects = projectEditions.flatMap(edition => edition.projects.map(project => ({ edition, project })));
  for (const { edition, project } of allProjects) {
    const source = new URL(project.sourceUrl);
    const key = source.origin + source.pathname;
    const previous = linksByPath.get(key);
    const officialAward = project.sourceUrl === edition.galleryUrl && project.award?.url === edition.galleryUrl
      ? project.award.overallRank !== undefined ? `rank:${project.award.overallRank}` : `category:${project.award.label.trim().toLowerCase()}`
      : null;
    if (previous) {
      expect(previous.editionId).toBe(edition.id);
      expect(previous.awards.has(null)).toBe(false);
      expect(officialAward).not.toBeNull();
      expect(previous.awards.has(officialAward)).toBe(false);
      previous.awards.add(officialAward);
    } else {
      linksByPath.set(key, { editionId: edition.id, awards: new Set([officialAward]) });
    }
  }
  const tokyo = projectEditions.find(e => e.id === "ai-companion-tokyo-2026")!;
  expect(tokyo.projects).toHaveLength(4);
  expect(tokyo.projects.every(p => !p.award && !p.preview)).toBe(true);
  expect(tokyo.projects.find(p => p.slug === "tomodesk")?.summary).toContain("模拟");
});

test("homepage separates current year from archive, sorts by the latest source date and does not mutate input", () => {
  const original = [
    { id: "old", date: "2024-11-21" },
    { id: "spring", date: "2026-04-01", endDate: "2026-04-02" },
    { id: "latest", date: "2026-11-28" },
    { id: "future", date: "2027-03-22" },
    { id: "cross-year", date: "2025-12-31", endDate: "2026-01-02" },
  ];
  expect(splitCompetitionEditions(original, 2026).current.map(entry => entry.id)).toEqual(["latest", "spring", "cross-year"]);
  expect(splitCompetitionEditions(original, 2026).archived.map(entry => entry.id)).toEqual(["old"]);
  expect(splitCompetitionEditions(original, 2027).archived[0].id).toBe("latest");
  expect(original[0].id).toBe("old");
});

test("an empty competition year shows the latest three archived editions", () => {
  const latestYear = Math.max(...projectEditions.map(e => Number((e.endDate ?? e.date).slice(0, 4))));
  const archived = splitCompetitionEditions(projectEditionSummaries, latestYear + 1).archived;
  const fallback = homeCompetitionEditions(projectEditionSummaries, latestYear + 1);
  expect(fallback.showingRecent).toBe(true);
  expect(fallback.featured).toEqual(archived.slice(0, 3));
  expect(fallback.searchable).toEqual(archived);
  expect(homeCompetitionEditions([], latestYear).featured).toEqual([]);
});

test("Figma Make-a-thon separates category awards and links musical gesture experiments", () => {
  const figma = projectEditions.find(e => e.id === "figma-make-a-thon-mar-2026")!;
  const gemma = projectEditions.find(e => e.id === "gemma-hardware-hackathon-2026")!;
  const airwwave = figma.projects.find(p => p.slug === "airwwave")!;
  const djemma = gemma.projects.find(p => p.slug === "djemma")!;
  expect(figma.projects).toHaveLength(6);
  expect(figma.projects.filter(p => p.award?.overallRank).map(p => p.slug)).toEqual(["common-thread"]);
  expect(figma.projects.every(p => p.award?.url === figma.galleryUrl && !p.preview)).toBe(true);
  expect(relatedProjects(projectEditions, figma.id, airwwave).some(p => p.project.slug === "djemma")).toBe(true);
  expect(relatedProjects(projectEditions, gemma.id, djemma).some(p => p.project.slug === "airwwave")).toBe(true);
});

test("Meta selection preserves named awards and connects three gesture-based studies", () => {
  const meta = projectEditions.find(edition => edition.id === "meta-global-ai-developer-hackathon-2026")!;
  const synth = meta.projects.find(project => project.slug === "synthexis")!;
  const related = relatedProjects(projectEditions, meta.id, synth).map(entry => entry.project.slug);
  expect(related).toEqual(expect.arrayContaining(["djemma", "airwwave"]));
  expect(meta.projects.map(project => project.award?.label)).toEqual(["附加奖 · Best Creative Build", "Startup 赛道 · 第一名", "附加奖 · Most Viral Project"]);
  expect(meta.projects.every(project => project.award?.url === meta.galleryUrl && project.award?.overallRank === undefined)).toBe(true);
});

test("Tripothon records only the global award as an overall rank", () => {
  const edition = projectEditions.find(edition => edition.id === "tripothon-s1-2026")!;
  const [craftia, dear, aural] = edition.projects;
  expect(craftia.award?.overallRank).toBe(3);
  expect(dear.award?.label).toContain("旧金山 Demo Day");
  expect(dear.award?.overallRank).toBeUndefined();
  expect(aural.award).toBeUndefined();
  expect(relatedProjects(projectEditions, edition.id, aural).map(item => item.project.slug)).toContain("synthexis");
});

test("design research topics resolve build intents to multiple distinct, traceable product screens", () => {
  const slugs = [...allHackathonProducts.map(p => p.id), ...sourceProducts.map(p => p.slug)];
  expect(new Set(slugs).size).toBe(slugs.length);
  for (const topic of productTopics) {
    const members = sourceProducts.filter(p => p.topicId === topic.id);
    expect(members.length).toBeGreaterThanOrEqual(3);
    const matches = filterDailyCurations(`我想做一个${topic.aliases[0]}App`, "product").map(p => p.id);
    for (const p of members) {
      expect(matches).toContain(p.id);
      expect(productSources.some(source => source.id === p.sourceId)).toBe(true);
    }
  }
});

test("Paris official track winners stay separate and searchable, and EgoPlay uses the program date", () => {
  const edition = projectEditions.find(e => e.id === "physical-ai-paris-2026")!;
  expect(edition.date).toBe("2026-12-01");
  expect(edition.projects.flatMap(p => p.award ? [p.award.label] : [])).toEqual(["Demos 赛道 · 获奖", "DuckFightClub 赛道 · 获奖"]);
  expect(filterProjectSummaries(edition.projects, "Pictionagent", "", false).map(p => p.slug)).toEqual(["pictionagent"]);
  expect(edition.projects.find(p => p.slug === "pictionagent")?.award).toBeUndefined();
  expect(edition.projects.every(p => p.award?.overallRank === undefined && !p.preview)).toBe(true);
  expect(filterProjectSummaries(edition.projects, "地图", "人工复核", true).map(p => p.slug)).toEqual(["firewatch"]);
  const talk = dailyCurations.find(c => c.id === "siggraph-asia-2026-egoplay")!;
  expect(talk.eventDate).toBe("2026-12-01");
  expect(talk.eventSource).toContain("papers_1844");
  expect(talk.href).toBe("https://guochengqian.github.io/talks/egoplay/");
  expect(parseFolioIds(JSON.stringify([talk.id]), VALID_FOLIO_IDS)).toEqual([talk.id]);
});

test("Many-Videos Browsing keeps its program date, author material and bookmark identity", () => {
  const talk = dailyCurations.find(item => item.id === "siggraph-asia-2026-many-videos-browsing")!;
  expect(talk.eventDate).toBe("2026-12-01");
  expect(talk.eventSource).toContain("papers_1484");
  expect(talk.href).toBe("https://anranqi.github.io/img/mvb_author.pdf");
  expect(talk.summary).toContain("不是用画线控制生成");
  expect(parseFolioIds(JSON.stringify([talk.id]), VALID_FOLIO_IDS)).toEqual([talk.id]);
});

test("AI Creativity Awards records publication date and category recognition without overall ranks", () => {
  const edition = projectEditions.find(e => e.id === "ai-creativity-awards-2026")!;
  expect(edition.kind).toBe("design-award");
  expect(edition.date).toBe("2026-12-01");
  expect(edition.dateBasis).toBe("results");
  expect(edition.projects.map(p => p.name)).toEqual(["DesignPresso", "GenPresso", "Hallucinations of the Unseen"]);
  expect(edition.projects.every(p => p.award?.url === p.sourceUrl && !p.award?.overallRank && !p.preview)).toBe(true);
});


test("Tipstat lists only the published overall top three, not the ten live demos", () => {
  const edition = projectEditions.find(e => e.id === "tipstat-memory-hack-2026")!;
  expect(edition.date).toBe("2026-11-28");
  expect(edition.projects.map(p => p.award?.overallRank)).toEqual([1, 2, 3]);
  expect(edition.projects.every(p => p.sourceUrl === edition.galleryUrl && !p.demoUrl && !p.preview)).toBe(true);
  expect(filterProjectSummaries(edition.projects, "SQLite", "", true).map(p => p.slug)).toEqual(["avinash-pr"]);
});

test("competition call has no fabricated feed, entry or rank", () => {
  const id = "eucnff-ai-cinema-2026";
  const edition = projectEditions.find(item => item.id === id);
  expect(edition?.kind).toBe("open-call");
  expect(edition?.projects).toEqual([]);
  expect(edition?.call?.tracks).toHaveLength(2);
  expect(new Date(edition!.call!.deadline).toISOString()).toBe("2027-03-15T22:59:00.000Z");
  const urls = sitemap().map(entry => entry.url);
  expect(urls).toContain(`${SITE_URL}/hackathons/${id}`);
  expect(urls).not.toContain(`${SITE_URL}/hackathons/${id}/feed`);
});
