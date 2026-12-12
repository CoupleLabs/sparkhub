import { execFileSync } from "node:child_process";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test, expect } from "@playwright/test";
import sitemap from "@/app/sitemap";
import { validateCuratorialCatalog, VALID_FOLIO_IDS } from "@/lib/catalog-schema";
import { curationDetailPath, publishedCurations } from "@/lib/curation-details";
import { dailyCurations, orderCurations } from "@/lib/data";
import { allHackathonProducts } from "@/lib/hackathons";
import { buildCanonicalUrl } from "@/lib/seo";
import { sourceProducts } from "@/lib/source-products";
import { parseFolioIds } from "@/lib/useCuratorialFolio";
import { curationBatches } from "../build/curations";
import { searchableProjects } from "@/lib/project-catalog";
import { reviewCurationLinks } from "../scripts/review-curation-links";

test("URL and name matches prompt review without assigning a shared bookmark", () => {
  const pending = reviewCurationLinks(dailyCurations, searchableProjects);
  if (pending.length) console.warn("请人工复核以下跨展区候选", pending);
  const veil = dailyCurations.find(item => item.id === "veil-vexohacks-prototype")!;
  const unlinked = { ...veil, id: "review-example" };
  expect(reviewCurationLinks([veil], searchableProjects)).toEqual([]);
  expect(reviewCurationLinks([unlinked], searchableProjects)).toContainEqual(expect.objectContaining({
    reason: "来源网址相同", project: "/hackathons/vexohacks-2026/projects/veil",
  }));
  expect(reviewCurationLinks([{ ...unlinked, href: "https://example.org/veil" }], searchableProjects))
    .toContainEqual(expect.objectContaining({ reason: "作品名相近" }));
});

test("adding and removing one article updates the catalog, search, routes and folio", async () => {
  const cwd = await mkdtemp(join(tmpdir(), "sparkhub-curations-"));
  const generate = () => execFileSync(process.execPath, [resolve("scripts/register-curations.mjs")], { cwd });
  const manifest = join(cwd, "build/curations.ts");
  const file = join(cwd, "src/content/curations/zzz-fixture.ts");
  const id = "registration-fixture";
  const article = { ...publishedCurations[0], id, title: "UniqueFixtureTitle" };
  const order = Math.max(...curationBatches.map(batch => batch.order)) + 1;
  try {
    await cp("src/lib", join(cwd, "src/lib"), { recursive: true });
    await cp("src/content", join(cwd, "src/content"), { recursive: true });
    generate();
    const before = await readFile(manifest, "utf8");
    await writeFile(file, `
      import type { DailyCurationItem } from "../../lib/data";
      export const order = ${order};
      export const curations = ${JSON.stringify([article])} satisfies DailyCurationItem[];
    `);
    generate();

    const data: typeof import("@/lib/data") = await import(join(cwd, "src/lib/data"));
    const details: typeof import("@/lib/curation-details") = await import(join(cwd, "src/lib/curation-details"));
    const schema: typeof import("@/lib/catalog-schema") = await import(join(cwd, "src/lib/catalog-schema"));
    const filters: typeof import("@/lib/filters") = await import(join(cwd, "src/lib/filters"));
    const folio: typeof import("@/lib/folio") = await import(join(cwd, "src/lib/folio"));
    expect(schema.validateCuratorialCatalog()).toEqual([]);
    expect(data.dailyCurations).toEqual([article, ...dailyCurations]);
    expect(details.publishedCurations).toEqual([article, ...publishedCurations]);
    expect(details.curationDetailPath(id)).toBe(`/curations/${id}`);
    expect(filters.filterDailyCurations(article.title, "all")).toEqual([article]);
    expect(schema.VALID_FOLIO_IDS).toEqual(new Set([...VALID_FOLIO_IDS, id]));
    const saved = parseFolioIds(JSON.stringify([id]), schema.VALID_FOLIO_IDS);
    const markdown = folio.buildFolioMarkdown(folio.getFolioItems(saved), "2026-12-12");
    expect(markdown).toContain(`/curations/${id}`);
    expect(markdown).toContain(article.href);

    await rm(file);
    generate();
    expect(await readFile(manifest, "utf8")).toBe(before);
    expect(parseFolioIds(JSON.stringify(saved), VALID_FOLIO_IDS)).toEqual([]);
    expect(curationDetailPath(id)).toBeUndefined();
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
});

test("legacy detail paths and the mixed SIGGRAPH batch retain editorial order", () => {
  const ids = [
    "givemotion-render-parts", "qwen-svg-editable-motion", "nodetool-storyboard-takes",
    "color-schemer-semantic-tokens", "callable-lipsync", "excalideo-ai-edit-history",
    "elevencreative-flows-studio", "ultramock", "d20-bench", "neurips-2026-videomama-plusplus",
    "siggraph-asia-2026-cucat", "siggraph-asia-2026-canvascomposer", "siggraph-asia-2026-mise-en-video",
  ];
  expect(publishedCurations.map(item => item.id).filter(id => ids.includes(id))).toEqual(ids);
  const urls = sitemap().map(entry => entry.url);
  for (const id of ids) {
    expect(curationDetailPath(id)).toBe(`/curations/${id}`);
    expect(urls).toContain(buildCanonicalUrl(`/curations/${id}`));
    expect(VALID_FOLIO_IDS.has(id)).toBe(true);
  }
  expect(curationDetailPath("siggraph-asia-2026-memcomposer")).toBeUndefined();
  const siggraph = [
    "cucat", "memcomposer", "canvascomposer", "give", "mise-en-video", "many-videos-browsing", "egoplay",
  ].map(slug => `siggraph-asia-2026-${slug}`);
  expect(dailyCurations.map(item => item.id).filter(id => siggraph.includes(id))).toEqual(siggraph);
  expect(orderCurations([...curationBatches].reverse())).toEqual(orderCurations(curationBatches));
  expect(() => orderCurations([curationBatches[0], curationBatches[0]])).toThrow(/duplicate curation order/);
});

test("invalid routes, provenance and references cannot be published", () => {
  const article = publishedCurations[0];
  const product = sourceProducts[0];
  const errors = validateCuratorialCatalog([
    ...dailyCurations.filter(item => item.id !== "veil-vexohacks-prototype"),
    article,
    { ...article, id: "../unsafe", sourceName: " ", href: "" },
    { ...article, id: "veil-vexohacks-prototype" },
    { ...product, id: "broken-product", detail: "article", sourceId: "missing", slug: allHackathonProducts[0].id },
  ]).join("\n");
  expect(errors).toContain(`Duplicate catalog item ID: "${article.id}"`);
  expect(errors).toContain('Invalid curation ID "../unsafe"');
  expect(errors).toContain("missing provenance");
  expect(errors).toContain("invalid href");
  expect(errors).toContain('Conflicting detail routes for "veil-vexohacks-prototype"');
  expect(errors).toContain('Conflicting detail routes for "broken-product"');
  expect(errors).toContain('Unknown source "missing"');
  expect(errors).toContain("duplicate product route");
  expect(validateCuratorialCatalog(dailyCurations.filter(item => item.id !== "vexohacks-2026-wearables")))
    .toContain("Broken curation target: vexohacks-2026-wearables → vexohacks-2026/feed");
});
