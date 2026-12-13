import "server-only";

import { curationDetailPath, publishedCurations } from "./curation-details";
import { bookmarkId } from "./curation-targets";
import { productTopics, type ProductTopicId } from "./product-topics";
import { projectEditions } from "./project-catalog";
import { projectPath, relatedProjects, type ProjectRecord } from "./project-index";
import { sourceProductPath, sourceProducts } from "./source-products";

type Work = {
  id: string;
  path: string;
  title: string;
  source: string;
  tags: string[];
  topicId?: ProductTopicId;
  entry?: { editionId: string; project: ProjectRecord };
};

// Only records with a dedicated detail route. Prefer the project route for shared bookmarks.
const works = new Map<string, Work>();
function register(work: Work) {
  const id = bookmarkId(work.id);
  if (!works.has(id)) works.set(id, { ...work, id });
}
for (const { id: editionId, projects } of projectEditions) {
  for (const project of projects) {
    const path = projectPath(editionId, project.slug);
    register({ id: path, path, title: project.name, source: project.sourceUrl, tags: project.tags, entry: { editionId, project } });
  }
}
for (const item of publishedCurations) {
  register({ id: item.id, path: curationDetailPath(item.id)!, title: item.title, source: item.href, tags: item.tags });
}
for (const item of sourceProducts) {
  register({
    id: item.id, path: sourceProductPath(item), title: item.name + " · " + item.tagline,
    source: item.href, tags: item.tags, topicId: item.topicId,
  });
}

// Each note explains a comparison in both directions. Endpoints can be legacy bookmark IDs.
const figma = "figma-make-a-thon-mar-2026";
const connections = [
  [projectPath(figma, "duet-booth"), "siggraph-asia-2026-canvascomposer",
    "两人分开拍摄后，如何合成一张合照？对照异步拍照与人物图层摆位。"],
  [projectPath(figma, "reframe-it"), "ultramock",
    "同一张界面截图，可以先并排比较版式，也可以放进设备样机调整构图。"],
  [projectPath(figma, "common-thread"), "excalidraw",
    "在同一块画布上，参与者怎样接着别人的作品画下去？对照落针和共同绘图。"],
  ["veil-vexohacks-prototype", projectPath("genai-zurich-2026", "gocalma-redact"),
    "比较视频发出前的遮挡和文档导出前的脱敏，看看用户何时能核对敏感内容。"],
] as const;

// Exact tags are deliberately narrow across collections. “模板” alone would pair Reframe It with a diary.
const techniques = new Set(["分镜", "时间轴", "局部迭代", "多镜头", "设计交付", "图像分割", "情绪板", "灵感素材库", "流程图", "视图切换"]);
const families = [
  { label: "追溯原始记录", tags: ["来源可追溯", "来源追溯", "来源追踪"] },
  { label: "让观众选择探索路径", tags: ["互动叙事", "交互叙事"] },
  { label: "多人共用画布", tags: ["共享画布", "白板"] },
  { label: "分离前景与背景", tags: ["视频抠像", "可编辑蒙版", "遮罩修边"] },
];

function match(current: Work, other: Work, shared: string[]) {
  const note = connections.find(([a, b]) =>
    (bookmarkId(a) === current.id && bookmarkId(b) === other.id) ||
    (bookmarkId(b) === current.id && bookmarkId(a) === other.id));
  if (note) return { rank: 0, reason: "编辑推荐 · " + note[2] };

  if (current.topicId && current.topicId === other.topicId) {
    const topic = productTopics.find(topic => topic.id === current.topicId)!;
    return { rank: 1, reason: "同一专题 · " + topic.title + (shared.length ? " · " + shared.join(" / ") : "") };
  }
  // Preserve the existing project-to-project list and its stable tie order.
  if (current.entry && other.entry && shared.length) return;
  const exact = shared.filter(tag => techniques.has(tag));
  if (exact.length) return { rank: 2, reason: "共同手法 · " + exact.join(" / ") };
  for (const family of families) {
    const from = current.tags.find(tag => family.tags.includes(tag));
    const to = other.tags.find(tag => family.tags.includes(tag));
    if (from && to && from !== to) return { rank: 3, reason: family.label + " · " + from + " / " + to };
  }
}

type Recommendation = Work & { reason: string; summary?: string };
export function relatedWorks(id: string): { recommendations: Recommendation[]; sharedProjects: Recommendation[]; editionId?: string } {
  const current = works.get(bookmarkId(id));
  if (!current) return { recommendations: [], sharedProjects: [] };
  const matches = [];
  for (const other of works.values()) {
    if (current.id === other.id) continue;
    const shared = current.tags.filter(tag => other.tags.includes(tag));
    const result = match(current, other, shared);
    if (result) matches.push({ ...other, ...result, overlap: shared.length });
  }
  const recommendations = matches.sort((a, b) => a.rank - b.rank || b.overlap - a.overlap).slice(0, 4);
  const shown = new Set([current.id, ...recommendations.map(item => item.id)]);
  const sharedProjects = [];
  if (current.entry) {
    for (const { editionId, project, shared } of relatedProjects(projectEditions, current.entry.editionId, current.entry.project)) {
      const other = works.get(bookmarkId(projectPath(editionId, project.slug)))!;
      if (shown.has(other.id)) continue;
      shown.add(other.id);
      sharedProjects.push({ ...other, reason: "共同标签 · " + shared.join(" / "), summary: project.summary });
    }
  }
  return { recommendations, sharedProjects, editionId: current.entry?.editionId };
}
