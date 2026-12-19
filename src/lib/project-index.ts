import { matchesKeywords } from "./search-query";

export interface ProjectPreview {
  path: string;
  alt: string;
  credit: string;
  licenseUrl: string;
}
export interface ProjectRecord {
  slug: string;
  name: string;
  summary: string;
  takeaway: string;
  tags: string[];
  sourceUrl: string;
  demoUrl?: string;
  youtubeDemoId?: string;
  award?: { label: string; overallRank?: number; tied?: true; url?: string };
  preview?: ProjectPreview;
}
export interface ProjectEdition {
  id: string;
  name: string;
  date: string;
  endDate?: string;
  dateBasis?: "results" | "shortlist";
  kind?: "design-award" | "open-call";
  call?: {
    deadline: string;
    deadlineLabel: string;
    tracks: { title: string; summary: string; note: string; label: string; url: string }[];
  };
  location: string;
  officialUrl: string;
  galleryUrl: string;
  galleryLabel?: string;
  provenance: string;
  projects: ProjectRecord[];
}

export type ProjectEditionSummary = Pick<ProjectEdition, "id" | "name" | "date" | "endDate" | "dateBasis" | "kind"> & { projectCount: number };

export interface SearchableProject {
  sourceUrl: string;
  demoUrl?: string;
  preview?: ProjectPreview;
  path: string;
  editionName: string;
  name: string;
  tags: string[];
  summary: string;
}

export const editionPath = (id: string) => `/hackathons/${id}`;
export const editionFeedPath = (id: string) => `${editionPath(id)}/feed`;
export const editionCatalogPath = (id: string, kind?: ProjectEdition["kind"]) =>
  kind === "open-call" ? editionPath(id) : editionFeedPath(id);
export const projectPath = (id: string, slug: string) => `${editionPath(id)}/projects/${slug}`;

type EditionTags = string | readonly string[];
function selectedTags(tags: EditionTags) {
  return [...new Set((typeof tags === "string" ? [tags] : tags).filter(Boolean))];
}

export function filterProjectSummaries<T extends Omit<ProjectRecord, "takeaway" | "sourceUrl">>(
  projects: readonly T[], query: string, tags: EditionTags, winnersOnly: boolean,
) {
  const selected = selectedTags(tags);
  return projects.filter(project =>
    (!winnersOnly || !!project.award) &&
    selected.every(tag => project.tags.includes(tag)) &&
    matchesKeywords(query, [project.name, project.summary, ...project.tags, project.award?.label ?? ""])
  );
}
export function relatedProjects(editions: ProjectEdition[], editionId: string, project: ProjectRecord) {
  return editions.flatMap(edition => edition.projects.flatMap(candidate => {
    if (edition.id === editionId && candidate.slug === project.slug) return [];
    const shared = candidate.tags.filter(tag => project.tags.includes(tag));
    return shared.length ? [{ editionId: edition.id, project: candidate, shared }] : [];
  })).sort((a, b) => b.shared.length - a.shared.length).slice(0, 4);
}
export function editionFilterQuery(query: string, tags: EditionTags, winnersOnly: boolean) {
  const params = new URLSearchParams();
  if (query) params.set("q", query.slice(0, 100));
  for (const tag of selectedTags(tags)) {
    if (tag.length <= 40 && tag.trim() === tag) params.append("tag", tag);
  }
  if (winnersOnly) params.set("award", "1");
  return params.toString();
}

/** The exhibition updates when its static homepage is rebuilt; archive URLs remain stable. */
export function splitCompetitionEditions<T extends Pick<ProjectEditionSummary, "date" | "endDate">>(editions: readonly T[], year: number) {
  const sortDate = (entry: T) => entry.endDate ?? entry.date;
  const yearOf = (entry: T) => Number(sortDate(entry).slice(0, 4));
  const ordered = [...editions].sort((a, b) => sortDate(b).localeCompare(sortDate(a)));
  return {
    current: ordered.filter(entry => yearOf(entry) === year),
    archived: ordered.filter(entry => yearOf(entry) < year),
  };
}
export function homeCompetitionEditions(editions: ProjectEditionSummary[], year: number) {
  const { current, archived } = splitCompetitionEditions(editions, year);
  return {
    featured: current.length ? current : archived.slice(0, 3),
    searchable: [...current, ...archived],
    showingRecent: current.length === 0 && archived.length > 0,
  };
}

export function matchEditionTitle<T extends Pick<ProjectEditionSummary, "name">>(editions: readonly T[], query: string) {
  return editions.filter(entry => matchesKeywords(query, [entry.name]));
}
