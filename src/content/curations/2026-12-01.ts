import type { DailyCurationItem } from "../../lib/data";

const codeSummit = "https://ai.engineer/code/2026/talks";

export const order = 20;
export const curations = [
  {
    id: "aie-code-2026-lovable-long-running-agents",
    issueNo: "CURATION · 22",
    category: "event",
    categoryLabel: "AI 大会分享 · 长任务与产品验证",
    title: "Lovable：长任务 Agent 为什么先做减法",
    creatorOrHost: "Fabian Hedin（Lovable）· AI Engineer Code Summit",
    summary: "Lovable 联合创始人回顾早期多 Agent 分工如何拖慢产品，以及团队后来怎样用可恢复的任务历史、可分叉的工作环境和验证反馈支撑更长的任务。会议页附阅读版、时间戳和原回放入口。",
    curatorNote: "先把任务做对，再考虑并行。区分两类反馈：构建和浏览器检查回答「现在能不能用」，用户行为和结果指标回答「做的东西有没有用」。演讲中的性能和规模数字是团队自述。",
    eventDate: "2026-11-11",
    eventSource: codeSummit + "/fabian-hedin",
    tags: ["AI 大会", "AI Agent", "产品验证", "可恢复任务"],
    accent: "purple",
    href: codeSummit + "/fabian-hedin",
    sourceName: "讲稿与回放",
  },
  {
    id: "aie-code-2026-duolingo-ios-test-workflow",
    issueNo: "CURATION · 23",
    category: "event",
    categoryLabel: "AI 大会分享 · iOS 测试与代码审查",
    title: "Duolingo：用 AI 给成熟 iOS 项目补测试",
    creatorOrHost: "Kush Agrawal（Duolingo）· AI Engineer Code Summit",
    summary: "Duolingo 从较易测试的 MVVM 模块入手，按覆盖率和可测试性挑任务，让 Agent 写测试并提交 PR，再经过 CI、有限重试和人工审查。会议页附阅读版、时间戳和原回放入口。",
    curatorNote: "值得借鉴的是失败处理，不是追求生成行数：给修复设上限，生产代码和测试文件用不同改动规则，低价值候选先冷却。演讲中的覆盖率是团队报告，不是独立归因。",
    eventDate: "2026-11-11",
    eventSource: codeSummit + "/online-duolingo-tests",
    tags: ["AI 大会", "iOS", "AI Agent", "单元测试", "代码审查"],
    accent: "green",
    href: codeSummit + "/online-duolingo-tests",
    sourceName: "讲稿与回放",
  },
] satisfies DailyCurationItem[];
