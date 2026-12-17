import type { DailyCurationItem } from "../../lib/data";

export const order = 410;
export const curations = [
  {
    id: "animejs-editor-source-roundtrip",
    detail: "article",
    issueNo: "CURATION · 104",
    category: "website",
    categoryLabel: "设计工程 · 动效编辑",
    title: "Anime.js Editor：在时间轴改动效，回写源代码",
    creatorOrHost: "Anime.js 团队",
    summary: "Anime.js Editor 在浏览器里显示项目动画和可编辑关键帧。官方文档将编辑器加载在动画代码之前，通过开发环境的本地保存服务把改动写回项目；生产构建仍可用不加载编辑器的入口。它不是导出一份与项目脱节的动效 JSON，也不是给任意网站远程改代码。",
    curatorNote: "可以借鉴它把时间轴当成代码的另一个编辑入口：用三处关键帧做一个开关动画，在时间轴调中间点，检查 diff 是否只改对应参数，刷新后是否回读一致，再由 Git 撤回。先把回写限定在可识别的源文件和字段，再考虑支持更复杂的表达式。这里只核对官方安装和编辑文档，未连接作者示例的保存服务或实测回写。",
    tags: ["动效", "时间轴", "代码回写", "设计工程"],
    accent: "purple",
    href: "https://animejs.com/documentation/editor/getting-started/installation",
    sourceName: "Anime.js Editor 官方安装指南：开发入口与本地保存服务",
  },
] satisfies DailyCurationItem[];
