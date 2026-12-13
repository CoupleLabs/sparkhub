import type { DailyCurationItem } from "../../lib/data";

export const order = 230;
export const curations = [
  {
    id: "d20-bench",
    detail: "article",
    issueNo: "CURATION · 85",
    category: "product",
    categoryLabel: "独立工具 · AI 游戏评测",
    title: "D20 Bench：不跟剧情走，AI 主持人还能守住规则吗？",
    creatorOrHost: "John Polacek · D20 Adventures",
    summary: "D20 Bench 用 48 个单轮规则题和 5 段脚本化冒险评估模型担任 5E 游戏主持人的表现；这一版每个模型每项跑三次。Off-Script Detour 特意让玩家在推进前偏离主线几轮，观察主持人能否维持规则与状态。公开的逐轮记录可以回查判分依据。作者于北京时间 2026 年 12 月 6 日发帖介绍项目，并披露曾用 Claude 调整主持人提示词。分数衡量代码可判定的规则与状态，不代表叙事好坏，也不是通用模型排行；本站未重跑评测。",
    curatorNote: "做剧情助手或流程代理时，给同一任务加一个不推进主目标的岔路。比如让玩家中途检查车轮，再回到商队：剧情可以自由发挥，但库存、任务标记和角色位置不该凭空变化。把失败的断言连到原始交互，比给回答打一个总分更容易定位问题。",
    tags: ["AI 评测", "游戏设计", "叙事交互", "状态一致性", "Show HN"],
    accent: "purple",
    href: "https://d20bench.com/method",
    sourceName: "作者的方法说明、测试场景与逐轮记录",
  },
] satisfies DailyCurationItem[];
