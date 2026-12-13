import { editionFeedPath, projectPath } from "./project-index";

// Match editorial entries explicitly. Several different winners may share one source URL.
type CurationTarget = { editionId: string; projectSlug?: string };

export const curationTargets: ReadonlyMap<string, CurationTarget> = new Map([
  ["vexohacks-2026-wearables", { editionId: "vexohacks-2026" }],
  ["veil-vexohacks-prototype", { editionId: "vexohacks-2026", projectSlug: "veil" }],
]);

export function linkedCurationPath(id: string) {
  const target = curationTargets.get(id);
  if (!target) return undefined;
  return target.projectSlug
    ? projectPath(target.editionId, target.projectSlug)
    : editionFeedPath(target.editionId);
}

// A reference to an entire event keeps its own bookmark. A project shares its detail path.
export function bookmarkId(id: string) {
  const target = curationTargets.get(id);
  return target?.projectSlug ? projectPath(target.editionId, target.projectSlug) : id;
}
