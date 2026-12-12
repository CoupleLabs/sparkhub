import { catalog, curationBatches, dailyCurations, getScanPlan, inspirationSources, validateCuratorialCatalog } from "./catalog.mjs";

export const emptyInbox = () => ({ version: 1, candidates: [], runs: [] });
const sources = new Map(inspirationSources.map(source => [source.id, source]));

export function plan(inbox, now = Date.now()) {
  return Object.entries(getScanPlan()).flatMap(([cadence, entries]) =>
    entries.map(({ id, name, url }) => {
      const latest = inbox.runs.findLast(run => run.sourceId === id);
      const days = { daily: 1, weekly: 7, monthly: 30 }[cadence];
      const due = !latest || latest.status === "failed" || now - Date.parse(latest.at) >= days * 86400000;
      return { id, name, url, cadence, due, last: latest?.status ?? "never",
        mode: ["github-projects", "show-hn"].includes(id) ? "api" : "manual" };
    })
  );
}

function text(value, max = 500) {
  if (typeof value !== "string" || !value.trim() || value.length > max) throw new Error("Invalid or missing text");
  return value.trim();
}
function url(value, strict = false) {
  const parsed = new URL(text(value, 2048));
  if (parsed.username || parsed.password || !(parsed.protocol === "https:" || (!strict && parsed.protocol === "http:"))) {
    throw new Error("Expected web URL without credentials");
  }
  return parsed.href;
}

function urlKey(value) {
  const parsed = new URL(value);
  parsed.hash = "";
  for (const key of [...parsed.searchParams.keys()]) {
    if (/^(utm_|gclid$|fbclid$)/i.test(key)) parsed.searchParams.delete(key);
  }
  return parsed.host.replace(/^www\./, "") + parsed.pathname.replace(/\/+$/, "") + parsed.search;
}
const nameKey = name => name.toLowerCase().replace(/[\s_-]+/g, "");

export function suggestions(inbox, candidate) {
  const names = new Set([candidate.name, ...candidate.aliases].map(nameKey).filter(Boolean));
  const key = urlKey(candidate.url);
  const matches = new Map();
  for (const work of [...catalog, ...inbox.candidates]) {
    if (work.key === candidate.key || work.status === "rejected") continue;
    const id = work.workId ?? work.id ?? work.key;
    const sameName = [work.name, ...(work.aliases ?? [])].some(name => names.has(nameKey(name)));
    if (!sameName && urlKey(work.url) !== key) continue;
    matches.set(id, { id, name: work.name, edition: work.edition, sameEdition: candidate.edition ? candidate.edition === work.edition : undefined,
      reason: urlKey(work.url) === key ? "url" : "name" });
  }
  return [...matches.values()];
}

export async function ingest(inbox, sourceId, read, at = new Date().toISOString()) {
  if (!sources.has(sourceId)) throw new Error("Unknown source: " + sourceId);
  const run = { sourceId, at };
  try {
    const items = await read();
    if (!Array.isArray(items) || items.length > 1000) throw new Error("Expected up to 1000 items");
    const seen = new Set(inbox.candidates.map(item => item.key));
    const additions = [];
    for (const item of items) {
      const entryId = text(item.entryId, 200);
      const key = sourceId + ":" + entryId;
      if (seen.has(key)) continue;
      seen.add(key);
      additions.push({
        key, sourceId, entryId, name: text(item.name), url: url(item.url),
        discussion: item.discussion ? url(item.discussion) : undefined,
        aliases: (item.aliases ?? []).map(alias => text(alias, 200)),
        edition: item.edition ? text(item.edition, 100) : undefined,
        observation: text(item.observation), discoveredAt: at, status: "pending",
      });
    }
    inbox.candidates.push(...additions);
    Object.assign(run, { status: additions.length ? "new" : "unchanged",
      added: additions.length, duplicates: items.length - additions.length });
  } catch (error) {
    Object.assign(run, { status: "failed", error: error.message });
  }
  inbox.runs.push(run);
  return run;
}

function articleFields(input, id, evidenceUrl, observation) {
  const article = {
    id, detail: "article", issueNo: text(input.issueNo), category: "website",
    title: text(input.title), categoryLabel: text(input.categoryLabel),
    creatorOrHost: text(input.creatorOrHost), summary: text(input.summary, 1500),
    curatorNote: observation, tags: input.tags.map(tag => text(tag, 40)),
    href: evidenceUrl, sourceName: text(input.sourceName), accent: "purple",
  };
  const errors = validateCuratorialCatalog([...dailyCurations, article]);
  if (errors.length) throw new Error(errors.join("\n"));
  return article;
}

export function review(inbox, key, decision, now = new Date().toISOString()) {
  const item = inbox.candidates.find(candidate => candidate.key === key);
  if (!item || !["pending", "needs-evidence"].includes(item.status)) throw new Error("No open candidate: " + key);
  const { status, seconds } = decision;
  if (!Number.isSafeInteger(seconds) || seconds < 0) throw new Error("Specify review seconds");
  const changes = { status, reviewedAt: now, seconds: (item.seconds ?? 0) + seconds };
  if (["needs-evidence", "rejected"].includes(status)) {
    changes.reason = text(decision.reason);
  } else if (status === "approved") {
    const workId = text(decision.workId, 200);
    const existing = catalog.some(work => work.id === workId) ||
      inbox.candidates.some(candidate => candidate.status === "approved" && candidate.workId === workId);
    const evidenceUrl = url(decision.evidenceUrl, true);
    const observation = text(decision.observation, 1000);
    if (existing && decision.article) throw new Error("Existing work: attach only, do not generate a second article");
    if (!existing && !decision.article) throw new Error("New work needs reviewed article fields");
    Object.assign(changes, { workId, evidenceUrl, observation, verifiedAt: now, reason: undefined,
      article: existing ? undefined : articleFields(decision.article, workId, evidenceUrl, observation) });
  } else throw new Error("Invalid review status");
  Object.assign(item, changes);
  return item;
}

export function exportArticle(inbox, key, order) {
  const item = inbox.candidates.find(row => row.key === key);
  if (item?.status !== "approved" || !item.article) throw new Error("Only approved new articles can be exported");
  if (!Number.isSafeInteger(order) || order <= 0 || curationBatches.some(batch => batch.order === order)) {
    throw new Error("Choose an unused positive order");
  }
  const article = articleFields(item.article, item.workId, url(item.evidenceUrl, true), text(item.observation, 1000));
  return 'import type { DailyCurationItem } from "../../lib/data";\n\nexport const order = ' +
    order + ";\nexport const curations = " + JSON.stringify([article], null, 2) + " satisfies DailyCurationItem[];\n";
}

export function stats(inbox) {
  const ids = new Set(inbox.runs.map(run => run.sourceId));
  const bySource = [...ids].map(sourceId => {
    const runs = inbox.runs.filter(run => run.sourceId === sourceId);
    const items = inbox.candidates.filter(item => item.sourceId === sourceId);
    return {
      sourceId, added: items.length, duplicates: runs.reduce((sum, r) => sum + (r.duplicates ?? 0), 0),
      failed: runs.filter(r => r.status === "failed").length,
      newWorks: items.filter(item => item.article).length,
      extraSources: items.filter(item => item.status === "approved" && !item.article).length,
      reviewSeconds: items.reduce((sum, item) => sum + (item.seconds ?? 0), 0),
    };
  });
  const mix = { product: 0, visual: 0, frontier: 0 };
  for (const item of inbox.candidates) {
    const diet = sources.get(item.sourceId).diet;
    if (item.article && diet !== "toolkit") mix[diet]++;
  }
  return { bySource, approvedNewWorksBySourceDiet: mix };
}
