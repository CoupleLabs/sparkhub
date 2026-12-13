import type { SearchableProject } from "./project-index";
import type { FolioEntry } from "./folio-state";
import {
  aiContestCards,
  dailyCurations,
  featuredCards,
} from "./data";
import { allHackathonProducts } from "./hackathons";
import { sourceProductDetailPath, productSources, sourcePath } from "./source-products";
import { curationDetailPath } from "./curation-details";
import { bookmarkId, linkedCurationPath } from "./curation-targets";
import { inspirationSources } from "./sources";

export interface FolioItem {
  id: string;
  type: "featured" | "daily" | "hackathon" | "ai" | "source";
  typeLabel: string;
  catalogNo: string;
  title: string;
  authorOrHost: string;
  summary: string;
  curatorNote?: string;
  tags: string[];
  href?: string;
  detailPath?: string;
  accent: "accent" | "purple" | "green" | "yellow";
}

export const DEFAULT_SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://couplelabs.github.io/sparkhub/";

export function getFolioItems(likedIds: readonly string[], projects: readonly SearchableProject[] = []): FolioItem[] {
  if (likedIds.length === 0) return [];
  const likedSet = new Set(likedIds.map(bookmarkId));
  const list: FolioItem[] = [];

  featuredCards.forEach((c) => {
    if (likedSet.has(c.id)) {
      list.push({
        id: c.id,
        type: "featured",
        typeLabel: "常设馆藏",
        catalogNo: c.catalogNo,
        title: c.title,
        authorOrHost: c.author,
        summary: c.subtitle,
        tags: c.tags.map((t) => t.label),
        href: c.href,
        accent: "accent",
      });
    }
  });

  dailyCurations.forEach((d) => {
    const id = bookmarkId(d.id);
    // Prefer the indexed project. Keep the editorial link usable while its index is offline.
    if (likedSet.has(id) && (id === d.id || !projects.some(project => project.path === id))) {
      list.push({
        id,
        type: "daily",
        typeLabel: "每日漫游",
        catalogNo: d.issueNo,
        title: d.title,
        authorOrHost: d.creatorOrHost,
        summary: d.summary,
        curatorNote: d.curatorNote,
        tags: d.tags,
        href: d.href,
        detailPath: curationDetailPath(d.id) ?? linkedCurationPath(d.id) ?? sourceProductDetailPath(d.id),
        accent: d.accent,
      });
    }
  });

  allHackathonProducts.forEach((p) => {
    if (likedSet.has(p.id)) {
      list.push({
        id: p.id,
        type: "hackathon",
        typeLabel: "黑客松造物",
        catalogNo: p.catalogNo,
        title: p.title,
        authorOrHost: `${p.team.name} · ${p.hackathonName}`,
        summary: p.summary,
        tags: [p.targetPlatform, ...p.techStack.slice(0, 2)],
        href: p.officialUrl,
        accent: "accent",
      });
    }
  });

  for (const project of projects) {
    if (likedSet.has(project.path)) {
      list.push({
        id: project.path, type: "hackathon", typeLabel: "赛事作品", catalogNo: "PROJECT",
        title: project.name, authorOrHost: project.editionName, summary: project.summary,
        href: project.sourceUrl, tags: project.tags, detailPath: project.path, accent: "accent",
      });
    }
  }

  aiContestCards.forEach((a) => {
    if (likedSet.has(a.id)) {
      list.push({
        id: a.id,
        type: "ai",
        typeLabel: "AI 算法特展",
        catalogNo: a.catalogNo,
        title: a.title,
        authorOrHost: a.meta,
        summary: a.curatorNote,
        tags: a.tags ?? ["AI生成"],
        href: a.href,
        accent: a.badgeColor,
      });
    }
  });

  inspirationSources.forEach((s) => {
    if (likedSet.has(s.id)) {
      list.push({
        id: s.id,
        type: "source",
        typeLabel: "灵感信源",
        catalogNo: s.group ? `RADAR · ${s.group}` : "RADAR",
        title: s.name,
        authorOrHost: s.url,
        summary: s.summary,
        tags: s.focus,
        href: s.url,
        detailPath: productSources.some(source => source.id === s.id) ? sourcePath(s.id) : undefined,
        accent: "yellow",
      });
    }
  });

  return list;
}

export function buildFolioMarkdown(
  items: readonly FolioItem[],
  today: string,
  siteUrl: string = DEFAULT_SITE_URL,
  entries: readonly FolioEntry[] = [],
): string {
  const metadata = new Map(entries.map(entry => [entry.id, entry]));
  const personalText = (value: string) => value.replace(/[\\`*_{}[\]<>#!|~]/g, "\\$&").replace(/\r?\n|\r/g, "\n  ");
  let md = `# SparkHub 个人策展档案 · Curatorial Folio\n\n`;
  md += `> 导出日期：${today} | 典藏总量：${items.length} 件灵感馆藏\n`;
  md += `> 来源：SparkHub 数字艺术与灵感策展志 (${siteUrl})\n\n---\n\n`;

  items.forEach((item, index) => {
    md += `### ${index + 1}. [${item.catalogNo}] ${item.title}\n`;
    md += `- **类别**：${item.typeLabel}\n`;
    md += `- **作者 / 出处**：${item.authorOrHost}\n`;
    md += `- **文献摘要**：${item.summary}\n`;
    const personal = metadata.get(item.id);
    if (personal?.savedAt) md += `- **收藏时间**：${personal.savedAt}\n`;
    if (personal?.folders.length) md += `- **所属画夹**：${personal.folders.map(personalText).join("、")}\n`;
    if (personal?.tags.length) md += `- **个人标签**：${personal.tags.map(personalText).join("、")}\n`;
    if (item.curatorNote) md += `- **策展手记**：${item.curatorNote}\n`;
    if (personal?.note) md += `- **个人备注**：${personalText(personal.note)}\n`;
    if (item.tags.length > 0) {
      md += `- **标签**：${item.tags.map((t) => `#${t}`).join(" ")}\n`;
    }
    if (item.detailPath) md += `- **${item.type === "source" ? "网站详情" : "作品详情"}**：${siteUrl.replace(/\/+$/, "")}${item.detailPath}\n`;
    if (item.href) {
      md += `- **直达链接**：${item.href}\n`;
    }
    md += `\n`;
  });

  return md;
}
