import { dailyCurations } from "./data";

const publishedIds = new Set(["siggraph-asia-2026-canvascomposer", "siggraph-asia-2026-cucat"]);

export const publishedCurations = dailyCurations.filter(item => publishedIds.has(item.id));

export function curationDetailPath(id: string) {
  return publishedIds.has(id) ? `/curations/${id}` : undefined;
}
