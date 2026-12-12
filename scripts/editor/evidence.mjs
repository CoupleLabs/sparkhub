import { createHash } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { privateDir } from "./store.mjs";
import {
  aiContestCards, allHackathonProducts, dailyCurations, featuredCards, hackathonEditions,
  inspirationSources, projectEditions, projectPath,
} from "./catalog.mjs";

export const emptyEvidence = () => ({ version: 1, checks: [], reviews: [], copies: [] });

export function inventory() {
  const urls = new Map();
  function add(id, role, url, resultDate) {
    if (!url) return;
    const parsed = new URL(url);
    if (!urls.has(url)) urls.set(url, {
      url, uses: [], manual: /(^|\.)devpost\.com$/i.test(parsed.hostname) ||
        inspirationSources.some(source => source.access === "browser" && new URL(source.url).hostname === parsed.hostname),
    });
    urls.get(url).uses.push({ id, role, resultDate });
  }
  for (const source of inspirationSources) add(source.id, "source", source.url);
  for (const item of [...dailyCurations, ...featuredCards, ...aiContestCards]) {
    add(item.id, item.href?.includes("/releases/") ? "release" : "original", item.href);
    for (const key of ["eventSource", "directoryUrl", "galleryUrl", "discussionUrl", "projectUrl"]) add(item.id, key, item[key]);
    add(item.id, "reading", item.reading?.url);
    add(item.id, "image", item.screenshot?.url);
    add(item.id, "permission", item.screenshot?.licenseUrl);
  }
  for (const item of [...hackathonEditions, ...allHackathonProducts]) {
    add(item.id, "original", item.officialUrl);
    add(item.id, "repository", item.githubUrl);
  }
  for (const edition of projectEditions) {
    const resultDate = edition.dateBasis === "results" ? edition.date : undefined;
    add(edition.id, "organizer", edition.officialUrl);
    add(edition.id, "gallery", edition.galleryUrl, resultDate);
    for (const project of edition.projects) {
      const id = projectPath(edition.id, project.slug);
      add(id, "original", project.sourceUrl);
      add(id, "demo", project.demoUrl);
      add(id, "permission", project.preview?.licenseUrl);
      if (project.award) add(id, "award", project.award.url ?? (project.demoUrl ? edition.galleryUrl : project.sourceUrl), resultDate);
    }
  }
  return [...urls.values()].sort((a, b) => Number(priority(b)) - Number(priority(a)));
}

function priority(row) {
  return row.uses.some(use => ["release", "award"].includes(use.role));
}

export function classify(status) {
  if (status >= 200 && status < 300) return "responded";
  if (status >= 300 && status < 400) return "redirect";
  if ([401, 403, 429, 451].includes(status)) return "restricted";
  if ([404, 410].includes(status)) return "missing";
  return "temporary";
}

export async function probe(row, request = fetch) {
  const { url, manual } = row;
  const checkedAt = new Date().toISOString();
  if (manual) return { url, checkedAt, status: "manual" };
  try {
    const response = await request(url, { method: "HEAD", signal: AbortSignal.timeout(10000), redirect: "manual" });
    const status = classify(response.status);
    return { url, checkedAt, code: response.status, status,
      location: status === "redirect" ? response.headers.get("location") : undefined };
  } catch (error) {
    return { url, checkedAt, status: "temporary", error: error.name };
  }
}

export function report(store, rows = inventory()) {
  const checks = new Map(store.checks.map(row => [row.url, row]));
  const reviews = new Map(store.reviews.map(row => [JSON.stringify([row.url, row.workId]), row]));
  return rows.map(row => {
    const check = checks.get(row.url);
    const uses = row.uses.map(use => {
      const review = reviews.get(JSON.stringify([row.url, use.id]));
      const status = review && (!check || review.verifiedAt >= check.checkedAt) ? review.status : check?.status ?? "unchecked";
      const needsReview = !["verified", "confirmed-missing"].includes(status) &&
        (status !== "responded" || ["award", "release"].includes(use.role) || review?.status === "pending");
      return { ...use, status, review, needsReview };
    });
    return { ...row, uses, priority: priority(row), check,
      needsReview: uses.some(use => use.needsReview),
      copies: store.copies.filter(copy => copy.url === row.url) };
  });
}

function required(value) {
  if (typeof value !== "string" || !value.trim()) throw new Error("Missing evidence or permission details");
  return value.trim();
}
function date(value) {
  if (value == null) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || new Date(value).toISOString().slice(0, 10) !== value) {
    throw new Error("Invalid date");
  }
  return value;
}

// Network checks never set editorial dates or declare that a work has disappeared.
export function recordReview(store, row, input) {
  if (!["verified", "confirmed-missing", "pending"].includes(input.status)) throw new Error("Invalid decision");
  if (!row.uses.some(use => use.id === input.workId)) throw new Error("Unknown work for this URL");
  const review = {
    url: row.url, workId: input.workId, status: input.status, note: required(input.note),
    discoveredAt: date(input.discoveredAt), publishedAt: date(input.publishedAt),
    resultDate: date(input.resultDate), verifiedAt: new Date().toISOString(),
  };
  store.reviews.push(review);
  return review;
}

const digest = bytes => createHash("sha256").update(bytes).digest("hex");
export async function preserve(store, row, input, dir = privateDir) {
  const permission = required(input.permission);
  const source = required(input.file);
  const note = required(input.note);
  const info = await stat(source);
  if (!info.isFile() || !info.size || info.size > 25_000_000) throw new Error("Expected a local file up to 25 MB");
  const data = await readFile(source);
  const sha256 = digest(data);
  const folder = join(dir, "copies");
  await mkdir(folder, { recursive: true, mode: 0o700 });
  const file = join(folder, sha256);
  try {
    await writeFile(file, data, { mode: 0o600, flag: "wx" });
  } catch (error) {
    if (error.code !== "EEXIST" || digest(await readFile(file)) !== sha256) throw error;
  }
  const existing = store.copies.find(copy => copy.sha256 === sha256 && copy.url === row.url);
  if (existing) return existing;
  const copy = { url: row.url, savedAt: new Date().toISOString(), sha256, size: data.length, permission, note };
  store.copies.push(copy);
  return copy;
}

export async function verifyCopies(store, dir = privateDir) {
  return Promise.all(store.copies.map(async ({ url, sha256 }) => {
    if (!/^[0-9a-f]{64}$/.test(sha256)) throw new Error("Invalid evidence hash");
    const file = join(dir, "copies", sha256);
    const ok = await readFile(file).then(data => digest(data) === sha256, () => false);
    return { url, file, ok };
  }));
}
