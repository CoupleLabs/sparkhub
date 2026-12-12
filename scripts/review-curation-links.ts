import type { DailyCurationItem } from "../src/lib/data";
import type { SearchableProject } from "../src/lib/project-index";
import { curationTargets } from "../src/lib/curation-targets";

function sourceKey(href: string) {
  const url = new URL(href);
  // Fragments can point to a section of a project page. Keep identity-bearing
  // queries such as YouTube watch?v= and Hacker News item?id= intact.
  return url.hostname.replace(/^www\./, "") + url.pathname.replace(/\/+$/, "") + url.search;
}

function nameKey(value: string) {
  return value.toLowerCase().replace(/[\s_-]+/g, "");
}

/** Report possible matches for an editor. Never infer bookmark identity from a URL. */
export function reviewCurationLinks(items: readonly DailyCurationItem[], projects: readonly SearchableProject[]) {
  const candidates = projects.map(project => ({
    project, url: sourceKey(project.sourceUrl), name: nameKey(project.name),
  }));
  return items.flatMap(item => {
    if (curationTargets.has(item.id) || item.category === "event") return [];
    const url = sourceKey(item.href);
    const name = nameKey("name" in item ? item.name : item.title.split(/[：:—]/, 1)[0]);
    return candidates.flatMap(candidate => {
      const sameUrl = candidate.url === url;
      if (!sameUrl && (!name || candidate.name !== name)) return [];
      return [{
        curation: item.id,
        edition: candidate.project.editionName,
        project: candidate.project.path,
        reason: sameUrl ? "来源网址相同" : "作品名相近",
      }];
    });
  });
}
