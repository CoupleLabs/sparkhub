import type { DailyCurationItem } from "../../lib/data";

export const order = 260;
export const curations = [
  {
    id: "excalideo-ai-edit-history",
    detail: "article",
    issueNo: "CURATION · 89",
    category: "product",
    categoryLabel: "创作工具 · AI 剪辑",
    title: "Excalideo：让每次 AI 剪辑都有可回退的版本",
    creatorOrHost: "Tahirou Laouan Magagi · Excalideo",
    summary: "Excalideo 是一款浏览器视频编辑器。按官方 12 月 6 日更新，编辑器在 AI 请求前保存一个版本，允许从回复下方撤销该次请求；恢复旧版本之前也会先保存当前状态。导出的工程文件导入时另开副本，不覆盖原工程。本文依据官方文档，尚未实测 AI 撤销能否保留请求之后的手动编辑。工程版本本地保存，不代表所有 AI 路径都不传数据：官方隐私说明列有转录、素材摘要或小尺寸画面等例外。",
    curatorNote: "最值得借鉴的是让版本历史说得清「哪个请求改了什么」，而不是让用户猜撤到哪一步。做三镜头编辑器时，可以在 AI 替换第二镜期间手动改标题，再点撤销。验收标准：第二镜回到原素材与剪辑点，标题和第一、三镜保持不变；若任务仍在跑，迟到的结果也不能覆盖撤销后的时间轴。这个隔离标准是策展建议，不是 Excalideo 已验证的行为。",
    tags: ["AI 视频", "时间轴", "版本历史", "撤销", "局部迭代"],
    accent: "purple",
    href: "https://excalideo.com/changelog",
    sourceName: "Excalideo 官方：版本历史与工程文件",
  },
] satisfies DailyCurationItem[];
