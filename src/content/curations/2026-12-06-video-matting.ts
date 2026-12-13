import type { DailyCurationItem } from "../../lib/data";

export const order = 220;
export const curations = [
  {
    id: "neurips-2026-videomama-plusplus",
    detail: "article",
    issueNo: "CURATION · 84",
    category: "event",
    categoryLabel: "AI 大会论文 · 视频抠像",
    title: "VideoMaMa++：让视频抠像在分段接缝处不跳变",
    creatorOrHost: "Sangbeom Lim、Seoung Wug Oh、Heeji Yoon、Seungryong Kim、Joon-Young Lee · NeurIPS 2026",
    summary: "从视频和粗遮罩估计带透明度的前景。按片段独立精修容易让头发或半透明边缘在接缝闪烁；作者把上一段的精修结果带入下一段，并让各段共享一个参考帧，减少漂移。2026 年 10 月 19 日是预印本提交日，不是会议演讲日。项目页是作者的对比演示，不是大会回放。仓库仍将模型权重列为待发布，本次未运行推理。",
    curatorNote: "如果编辑器把长视频拆段处理，验收不要只抽每段中间一帧。先在分段点前后几帧切换黑白底，观察细发和薄纱的透明度是否跳变；再检查长片尾段和首帧参考是否偏离。把这些接缝标在时间线上，比单看一张效果图更容易发现问题。",
    tags: ["AI 视频", "视频抠像", "透明通道", "时序一致性", "研究原型"],
    accent: "purple",
    href: "https://cvlab-kaist.github.io/VideoMaMa-PlusPlus/",
    sourceName: "作者项目页、论文与分段对比演示",
  },
] satisfies DailyCurationItem[];
