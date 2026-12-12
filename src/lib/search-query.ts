import { normalizeBuildQuery } from "./product-topics";

function normalize(value: string) {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

export function matchesKeywords(query: string, fields: readonly string[]): boolean {
  const phrase = normalize(query);
  if (!phrase) return true;
  const values = fields.map(normalize);
  const contains = (term: string) => values.some(value => value.includes(term));
  if (contains(phrase)) return true;

  // A separate final word can belong to a label such as “AI 应用” or “Web App”.
  const stripped = normalizeBuildQuery(phrase);
  const intent = phrase.startsWith(stripped) && /\s(?:应用|软件|app)$/.test(phrase)
    ? phrase
    : stripped;
  if (intent !== phrase && contains(intent)) return true;
  return intent.includes(" ") && intent.split(" ").every(contains);
}

export function sameTag(left: string, right: string) {
  return normalize(left) === normalize(right);
}

export function hasTag(tags: readonly string[], tag: string) {
  return tags.some(value => sameTag(value, tag));
}

export function matchesTags(selected: readonly string[], tags: readonly string[]) {
  return selected.every(tag => hasTag(tags, tag));
}

export function uniqueTags(tags: readonly string[]) {
  const labels = new Map<string, string>();
  for (const tag of tags) {
    const key = normalize(tag);
    if (key && !labels.has(key)) labels.set(key, tag.trim().replace(/\s+/g, " "));
  }
  return [...labels.values()];
}
