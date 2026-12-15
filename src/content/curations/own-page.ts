import type { DailyCurationItem } from "../../lib/data";

export const order = 360;
export const curations = [
  {
    id: "own-page-typed-widgets-undo",
    detail: "article",
    issueNo: "CURATION · 99",
    category: "website",
    categoryLabel: "创作者工具 · 个人主页",
    title: "own.page：把链接变成组件，让 AI 改动可以撤销",
    creatorOrHost: "own.page",
    summary: "own.page 用可拖动的组件搭建创作者个人页。官网展示了从现有主页导入内容；AI 编辑文档则把不同链接变成对应的组件，例如 YouTube 播放器、Spotify 播放器和普通预览卡。文档明确：连到 AI 应用后，编辑改动会立即在公开页生效，编辑器和聊天都能撤销一般改动，每页保留最近 20 条版本；删除子页不能撤销。详细说明列出的连接资格为 Pro、Business 或有效试用。本次核对官网和文档，未连接账户或测试发布。",
    curatorNote: "值得借鉴的是让 AI 改结构化组件，而不是每次重写整个页面。试着用同一个输入框贴入音乐链接、视频链接和普通文章，确认前两类得到播放器，文章保留原始链接。再只移动其中一个组件，撤销后检查位置和其他组件不变。涉及公开页面时，我会把变更预览和发布分开，明确哪些操作不能撤销；这是策展建议，不是 own.page 当前行为。",
    tags: ["创作者主页", "内容组件", "AI 编辑", "可撤销设计", "MCP"],
    accent: "purple",
    href: "https://own.page/ai",
    sourceName: "own.page 官方 AI 编辑与撤销说明",
  },
] satisfies DailyCurationItem[];
