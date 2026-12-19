// Validate reviewed public manifests. No network, credentials, or HTML ingestion.
const identifier = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const isId = value => typeof value === "string" && value.length <= 80 && identifier.test(value);
const text = (value, max) => typeof value === "string" && !!value.trim() && value.length <= max;
const ownKeys = (value, allowed) => !!value && !Array.isArray(value) && typeof value === "object" && Object.keys(value).every(key => allowed.includes(key));
const https = value => {
  try {
    const url = new URL(value);
    return text(value, 600) && url.protocol === "https:" && !url.username && !url.password;
  } catch { return false; }
};
function date(value) {
  if (typeof value !== "string" || !/^\d{4}-\d\d-\d\d$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00Z");
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}
export function validateEdition(input) {
  if (!ownKeys(input, ["id", "name", "date", "endDate", "dateBasis", "kind", "location", "officialUrl", "galleryUrl", "galleryLabel", "provenance", "projects"]) ||
    !isId(input.id) || !text(input.name, 150) || !text(input.location, 160) ||
    !date(input.date) ||
    (input.kind !== undefined && input.kind !== "design-award") || (input.dateBasis !== undefined && !["results", "shortlist"].includes(input.dateBasis)) ||
    (input.endDate !== undefined && (!date(input.endDate) || input.endDate < input.date || input.dateBasis !== undefined)) || !https(input.officialUrl) || !https(input.galleryUrl) ||
    (input.galleryLabel !== undefined && !text(input.galleryLabel, 100)) || !text(input.provenance, 500) || !Array.isArray(input.projects) || !input.projects.length || input.projects.length > 1000) {
    throw new Error("Invalid edition metadata or project count");
  }
  const slugs = new Set();
  const urls = new Map();
  const ranks = new Map();
  for (const p of input.projects) {
    if (!ownKeys(p, ["slug", "name", "summary", "takeaway", "sourceUrl", "tags", "award", "preview", "demoUrl", "youtubeDemoId"]) ||
      !isId(p.slug) || !text(p.name, 160) || !https(p.sourceUrl) ||
      (p.demoUrl !== undefined && !https(p.demoUrl)) || !text(p.summary, 420) || !text(p.takeaway, 700) ||
      !Array.isArray(p.tags) || !p.tags.length || p.tags.length > 10 ||
      p.tags.some(tag => !text(tag, 40) || tag.trim() !== tag) || new Set(p.tags).size !== p.tags.length) {
      throw new Error(`Invalid public project fields: ${p?.slug ?? "(unknown)"}`);
    }
    const uri = new URL(p.sourceUrl);
    const key = uri.hostname.replace(/^www\./, "") + uri.pathname.replace(/\/+$/, "");
    // Official results can document distinct category winners without ranking them.
    const awardKey = p.sourceUrl === input.galleryUrl && p.award?.url === input.galleryUrl &&
      text(p.award.label, 140) ? (Number.isInteger(p.award.overallRank)
        ? `rank:${p.award.overallRank}` : `category:${p.award.label.trim().toLowerCase()}`) : null;
    const previous = urls.get(key);
    if (slugs.has(p.slug) || (previous && (!awardKey || previous.has(null) || (awardKey.startsWith("category:") && previous.has(awardKey))))) {
      throw new Error(`Duplicate project: ${p.slug}`);
    }
    slugs.add(p.slug);
    if (previous) previous.add(awardKey);
    else urls.set(key, new Set([awardKey]));
    if (p.award !== undefined) {
      if (!ownKeys(p.award, ["label", "overallRank", "tied", "url"]) || !text(p.award.label, 140) || (p.award.url !== undefined && !https(p.award.url))) throw new Error(`Invalid award: ${p.slug}`);
      const position = p.award.overallRank;
      if (p.award.tied !== undefined && (p.award.tied !== true || position === undefined || !p.award.url)) throw new Error(`Tied rank needs an explicit overall position and a result source: ${p.slug}`);
      if (position !== undefined) {
        const prior = ranks.get(position);
        if (!Number.isInteger(position) || position < 1 || (prior && !(p.award.tied === true && prior.tied && p.award.url === prior.url && !prior.projects.has(key)))) throw new Error(`Invalid or duplicate overall rank: ${p.slug}`);
        if (prior) prior.projects.add(key);
        else ranks.set(position, { tied: p.award.tied === true, url: p.award.url, projects: new Set([key]) });
      }
    }
    if (p.youtubeDemoId !== undefined) {
      if (!text(p.youtubeDemoId, 11) || !/^[A-Za-z0-9_-]{11}$/.test(p.youtubeDemoId) ||
        ![`https://www.youtube.com/watch?v=${p.youtubeDemoId}`, `https://youtu.be/${p.youtubeDemoId}`].includes(p.demoUrl)) {
        throw new Error(`Embedded video must match the original demo: ${p.slug}`);
      }
    }
    if (p.preview !== undefined && (!ownKeys(p.preview, ["path", "alt", "credit", "licenseUrl"]) ||
      !/^\/project-previews\/[a-z0-9-]+\.(?:png|webp|jpe?g)$/.test(p.preview.path) || !text(p.preview.alt, 180) ||
      !text(p.preview.credit, 180) || !https(p.preview.licenseUrl))) {
      throw new Error(`Preview requires a local file, alt text, author and licence/permission URL: ${p.slug}`);
    }
  }
  return input;
}
