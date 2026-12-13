import { createJiti } from "jiti";

const load = createJiti(import.meta.url);
export const { getScanPlan, inspirationSources } = await load.import("../../src/lib/sources.ts");
export const { dailyCurations } = await load.import("../../src/lib/data.ts");
export const { bookmarkId } = await load.import("../../src/lib/curation-targets.ts");
export const { projectEditions } = await load.import("../../src/lib/project-catalog.ts");
export const { projectPath } = await load.import("../../src/lib/project-index.ts");
export const { validateCuratorialCatalog } = await load.import("../../src/lib/catalog-schema.ts");
export const { curationBatches } = await load.import("../../build/curations.ts");
export const { allHackathonProducts, hackathonEditions } = await load.import("../../src/lib/hackathons.ts");
export const { aiContestCards, featuredCards } = await load.import("../../src/lib/data.ts");

export const catalog = [
  ...dailyCurations.map(item => ({
    id: bookmarkId(item.id), name: item.name ?? item.title.split(/[：—]/)[0].trim(), url: item.href,
  })),
  ...allHackathonProducts.map(item => ({ id: item.id, name: item.title, url: item.officialUrl })),
  ...projectEditions.flatMap(edition => edition.projects.map(item => ({
    id: projectPath(edition.id, item.slug), name: item.name, url: item.sourceUrl, edition: edition.id,
  }))),
];
