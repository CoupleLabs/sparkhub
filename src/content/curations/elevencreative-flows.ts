import type { DailyCurationItem } from "../../lib/data";

export const order = 250;
export const curations = [
  {
    id: "elevencreative-flows-studio",
    detail: "article",
    issueNo: "CURATION · 88",
    category: "product",
    categoryLabel: "创作工具 · 生成与剪辑",
    title: "ElevenCreative Flows：生成素材走节点，成片剪辑走时间轴",
    creatorOrHost: "ElevenLabs · ElevenCreative",
    summary: "ElevenLabs 在 12 月 7 日的更新中，把多轨 Studio 编辑器做成 Flows 画布里的节点。按官方演示，接入上游的视频、图片、音频和文字后，可以在时间轴上修剪、排列、叠放并导出；Flows 文档也说明能单独重跑一个节点。本站核对的是官方发布与文档，没有登录试剪；重跑后是否保留已经剪好的片段、入出点和音轨偏移，尚未验证。",
    curatorNote: "节点图回答「素材怎么来的」，时间轴回答「观众何时看到它」。做三镜头编辑器时，可以先用三个等长的本地片段验收：只替换第二镜，检查第一、三镜的素材、剪辑点和音轨偏移保持不变，再看迟到的旧生成结果会不会覆盖新版本。这是借鉴方案，不是 Flows 已实现的保证。",
    tags: ["AI 视频", "多镜头", "时间轴", "节点工作流", "局部迭代"],
    accent: "purple",
    href: "https://elevenlabs.io/blog/whats-new-in-flows",
    sourceName: "ElevenLabs 官方：Studio 节点与时间轴演示",
  },
] satisfies DailyCurationItem[];
