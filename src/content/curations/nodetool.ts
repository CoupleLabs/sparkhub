import type { DailyCurationItem } from "../../lib/data";

export const order = 290;
export const curations = [
  {
    id: "nodetool-storyboard-takes",
    detail: "article",
    issueNo: "CURATION · 92",
    category: "product",
    categoryLabel: "创作工具 · 分镜剪辑",
    title: "NodeTool：先选候选镜头，再决定是否重建时间轴",
    creatorOrHost: "NodeTool 团队",
    summary: "NodeTool 将 AI 编辑结果保存为候选镜头（take），由剪辑者决定是否采用。官方文档区分两种操作：为已关联的分镜选用另一个候选，会更新对应的时间轴片段；主动重建时间轴则会重新铺排由分镜生成的片段，重做这些片段上的裁切，但保留手动添加的轨道和片段。公开示例可打开时间轴并拨动播放状态，本次未确认画面完整播放，也未实测生成、换片或重建。",
    curatorNote: "值得借鉴的是把「预览候选」「换掉这一镜」「按分镜重排」做成三个不同动作。验收时，用三镜工程先裁短第二镜、再手动加一条字幕：换候选应只动第二镜，保留其他两镜和字幕；如果候选太短，明确提示，而不是挤动后续镜头。重建前单独列出会被重做的裁切。这是可复用的验收建议，不是对 NodeTool 换片隔离或裁切行为的实测结论。",
    tags: ["AI 视频", "时间轴", "分镜", "候选镜头", "局部迭代"],
    accent: "purple",
    href: "https://docs.nodetool.ai/storyboard-editor#assemble-a-timeline",
    sourceName: "NodeTool 官方：分镜候选与时间轴重建",
  },
] satisfies DailyCurationItem[];
