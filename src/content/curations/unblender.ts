import type { DailyCurationItem } from "../../lib/data";

export const order = 440;
export const curations = [
  {
    id: "unblender-browser-blender",
    detail: "article",
    issueNo: "CURATION · 107",
    category: "website",
    categoryLabel: "交互实验 · Agent 工作台",
    title: "Unblender：给人和 Agent 共用的浏览器 3D 工作台",
    creatorOrHost: "devty（Show HN）",
    summary: "Unblender 是独立的 Blender 浏览器演示，不是 Blender 基金会的官方产品。页面把 Sample、Open、Render 和 Download 放在同一个工具栏，并把 WebMCP 入口与 Activity 活动栏放在工作台旁。",
    curatorNote: "可以借鉴它对入口的区分：人先开示例，Agent 从单独入口接入，操作后的变化留在可见的活动栏。做 AI 剪辑工具时，可让活动记录说明改了哪个镜头，并在验证后再加入撤销功能。已核对原站界面与作者发布帖，未验证浏览器内成功渲染、Agent 操作、隐私边界或移动端兼容性。",
    tags: ["Agent 工作台", "WebMCP", "Blender", "设计工程", "活动记录"],
    accent: "green",
    href: "https://unblender.unoci.dev/",
    sourceName: "Unblender · 原始交互演示",
  },
] satisfies DailyCurationItem[];
