import type { DailyCurationItem } from "../../lib/data";

export const order = 420;
export const curations = [
  {
    id: "art-share-frozen-snapshot",
    detail: "article",
    issueNo: "CURATION · 105",
    category: "website",
    categoryLabel: "开源工具 · 交付与分享",
    title: "art：把 Agent 的可编辑草稿和对外快照分开",
    creatorOrHost: "haishanh",
    summary: "art 是面向个人的开源交付物仓库，支持 Markdown 和 HTML。作者将持续编辑的草稿与对外链接分开：分享时固定当时的内容和关联图片。公开样例展示了「Shared snapshot」、采集时间和目录；到期与撤销是作者文档所述能力，不代表收件人已经保存的副本会被收回。",
    curatorNote: "值得借鉴的是分享动作明确指向某个版本，而不是暴露仍在改的草稿。可以用一份脱敏排查报告验证：先分享 v1，再改草稿关键结论，确认旧链接仍显示 v1、页面能看出何时截取；改完再发 v2。分享前应能核对正文与附件是否适合外发，冻结版本本身不会脱敏。这里只核对了源码入口、作者说明及可访问的公开 Markdown 样例，未自建服务，也未实测编辑后隔离或撤销。",
    tags: ["Agent 工具", "文档分享", "版本快照", "交付验收"],
    accent: "purple",
    href: "https://art.haishan.me/s/art-pitch-zh",
    sourceName: "art 作者说明：公开快照、版本历史与分享边界",
  },
] satisfies DailyCurationItem[];
