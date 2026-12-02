import type { DailyCurationItem } from "../../lib/data";

export const siggraphAsiaCurations = [
  {
    id: "siggraph-asia-2026-egoplay",
    issueNo: "CURATION · 36",
    category: "event",
    categoryLabel: "AI 大会分享 · 视频编辑研究",
    title: "EgoPlay：等指定动作发生，再开始改视频",
    creatorOrHost: "Jinjie Mai、Gordon Guocheng Qian 等（Snap、KAUST）· SIGGRAPH Asia",
    summary: "这项第一视角视频研究把「何时改」加入指令：先判断指定事件是否出现，只编辑事件之后的片段。作者讲稿展示了没有触发事件时不作修改的例子。日期是大会排期，论文预印本于 7 月公开；这不是已上线的实时视频编辑产品。",
    curatorNote: "验收视频编辑功能时，别只看最终画面。用同一条指令对照触发前、触发后和未触发三个场景，检查编辑有没有过早开始或不该发生时误触发。",
    eventDate: "2026-12-01",
    eventSource: "https://sa2026.conference-schedule.org/presentation/?id=papers_1844&sess=sess147",
    tags: ["AI 视频", "事件触发", "时间控制", "研究原型"],
    accent: "purple",
    href: "https://guochengqian.github.io/talks/egoplay/",
    sourceName: "作者讲稿与演示",
  },
] satisfies DailyCurationItem[];
