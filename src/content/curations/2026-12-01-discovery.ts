import type { DailyCurationItem } from "../../lib/data";

export const discoveryCurations = [
  {
    id: "bg-be-gone",
    issueNo: "CURATION · 27",
    category: "product",
    categoryLabel: "开源原型 · 批量影像",
    title: "bg-be-gone：批量抠图也能手动修边",
    creatorOrHost: "Gabriela Cristei · Show HN",
    summary: "按项目文档，这款本地工具能移除背景或圈选特定物体，自动分割先生成可修正的蒙版。批处理保留原图，单个文件出错不妨碍其余文件。v1.2.0 提供 Windows 和 Linux 安装包；未实测。",
    curatorNote: "值得照搬的是顺序：先让模型给初稿，把加回和擦除边缘放在同一个编辑面板，再让用户决定是否保留。批量流程最好还能一眼看出哪些图片需要补救。",
    tags: ["本地 AI", "批量影像", "图像分割", "可编辑蒙版"],
    accent: "purple",
    href: "https://github.com/cristeigabriela/bg-be-gone/releases/tag/v1.2.0",
    sourceName: "原始版本说明",
  },
  {
    id: "episode-landing-page-experiments",
    issueNo: "CURATION · 28",
    category: "product",
    categoryLabel: "产品案例 · 落地页实验",
    title: "Episode：从生成落地页到真实访客实验",
    creatorOrHost: "Episode · Product Hunt 发布",
    summary: "Episode 官网演示了从 Figma 或 Claude Design 导入页面、编辑变体，以及设定目标人群、主要指标和流量分配的流程。示例数据来自厂商演示，不代表实际转化效果。",
    curatorNote: "测试前先说清让谁看到、观察什么行为、分多少流量。实验结束后只应用验证过的首屏改动，不必把整页一起换掉。",
    tags: ["落地页", "产品验证", "A/B 测试", "设计到发布"],
    accent: "green",
    href: "https://www.useepisode.com/",
    sourceName: "官方产品演示",
  },
] satisfies DailyCurationItem[];
