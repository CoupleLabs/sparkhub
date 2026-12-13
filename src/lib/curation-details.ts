import { dailyCurations } from "./data";

const publishedIds = new Set(["crispy-squish-pressure-release", "givemotion-render-parts", "qwen-svg-editable-motion", "nodetool-storyboard-takes", "color-schemer-semantic-tokens", "callable-lipsync", "excalideo-ai-edit-history", "elevencreative-flows-studio", "ultramock", "d20-bench", "neurips-2026-videomama-plusplus", "siggraph-asia-2026-canvascomposer", "siggraph-asia-2026-cucat", "siggraph-asia-2026-mise-en-video"]);

export const publishedCurations = dailyCurations.filter(item => publishedIds.has(item.id));

export function curationDetailPath(id: string) {
  return publishedIds.has(id) ? `/curations/${id}` : undefined;
}
