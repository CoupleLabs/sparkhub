import type { DailyCurationItem } from "../../lib/data";

export const order = 310;
export const curations = [
  {
    id: "givemotion-render-parts",
    detail: "article",
    issueNo: "CURATION · 94",
    category: "website",
    categoryLabel: "开源工具 · 动效审片",
    title: "givemotion：只改一个镜头，哪些片段可以不重渲",
    creatorOrHost: "Leonardo Grigorio",
    summary: "这是将代码动画导出为视频的开源工具。项目文档把渲染产物分成短片段并按内容判断能否复用：编辑一个镜头时，还会重渲涉及它的转场；修改镜头时长会影响后续时间轴，改全局样式或脚本可能使整片失效。强制重渲指定范围是排查缓存遗漏的手段，不等同于导出一个截取片段。此次核对了原项目文档，未实际渲染或测量提速。",
    curatorNote: "可以借鉴它对「修改范围」和「审片范围」的区分。做一条三镜头商品片，先只改中间镜头的价格，再单独把中间镜头延长一秒。第一轮比对相邻转场和片外声音，第二轮核对后续镜头、字幕和声画对点是否跟着移动。最后用无缓存全量渲染做对照；不要看到命中缓存就认定交付正确。",
    tags: ["动效", "AI 视频", "分镜", "渲染缓存", "开源工具"],
    accent: "purple",
    href: "https://github.com/givemotion/givemotion/blob/main/skills/givemotion/references/output.md#re-rendering-is-fast-the-parts-cache",
    sourceName: "givemotion 官方文档：分段缓存与重渲",
  },
] satisfies DailyCurationItem[];
