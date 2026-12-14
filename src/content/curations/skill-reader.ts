import type { DailyCurationItem } from "../../lib/data";

export const order = 340;
export const curations = [
  {
    id: "skill-reader-source-tracing",
    detail: "article",
    issueNo: "CURATION · 97",
    category: "website",
    categoryLabel: "开源工具 · Agent Skills",
    title: "Skill Reader：从流程图回到技能原文",
    creatorOrHost: "glennhuu",
    summary: "Skill Reader 把 GitHub 上的 SKILL.md 整理成可展开的流程图，并把关键步骤、输入和条件连回原文件。站内已有一个固定到提交版本的 docx 示例，同时展示元数据、激活正文和全部引用三种上下文估算。估算不是实际消耗，模型生成的流程也不是运行轨迹。此次核对了公开示例和作者文档，未安装技能或运行新的分析。",
    curatorNote: "技能目录可以先展示一条主路径，再把条件分支和原文放在同一屏内。给每张流程卡保留原文件、行范围和版本，不让 AI 摘要替代指令。用一份含条件分支的公开技能做验收：如果卡片找不到对应原句，就标记为推断；如果依赖来源缺失，就显示未核实，而不是安全通过。",
    tags: ["Agent Skills", "流程图", "原文溯源", "开源工具", "开发者工具"],
    accent: "purple",
    href: "https://readskill.app/github/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/docx",
    sourceName: "Skill Reader 官方 docx 示例",
  },
] satisfies DailyCurationItem[];
