import { dailyCurations } from "./data";

export const publishedCurations = dailyCurations.filter(item => item.detail === "article");
const publishedIds = new Set(publishedCurations.map(item => item.id));

export function curationDetailPath(id: string) {
  return publishedIds.has(id) ? `/curations/${id}` : undefined;
}
