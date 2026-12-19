import type { DailyCurationItem } from "../../lib/data";

export const order = 460;

export const curations = [
  {
    id: "king-balance-studio-editable-plan",
    detail: "article",
    issueNo: "CURATION · 109",
    category: "website",
    categoryLabel: "开源工具 · AI 音乐工作台",
    title: "King Balance Studio：先改音乐计划，再渲染音频",
    creatorOrHost: "citizenadam",
    summary: "作者的自托管工作台把音乐生成拆成两步：先生成可修改的计划，包含节拍速度、调性、拍号和风格描述，再渲染音频。README 还列出计划差异、逐字段执行标记和运行日志。工作台代码为 MIT，模型权重另有社区许可；作者列出的运行环境是 Linux 与 NVIDIA CUDA。",
    curatorNote: "如果做 AI 配乐工具，可在渲染前让创作者只把速度从 110 改到 90，保留调性和风格。音频生成后并排展示原计划、改动和实际执行的字段，让人分辨用户改了什么、系统用了什么。字段被执行不等于成品一定听得出变化。本条依据作者文档，未安装、下载权重或生成音频。",
    tags: ["AI 音乐", "可编辑计划", "生成记录", "自托管"],
    accent: "purple",
    href: "https://github.com/citizenadam/kingbalancemusic",
    sourceName: "King Balance Studio 作者仓库",
  },
] satisfies DailyCurationItem[];
