import type { DailyCurationItem } from "../../lib/data";

export const order = 350;
export const curations = [
  {
    id: "wanmint-shot-retake-budget",
    detail: "article",
    issueNo: "CURATION · 98",
    category: "website",
    categoryLabel: "创作工具 · 分镜预算",
    title: "WanMint：把重拍次数算进视频预算",
    creatorOrHost: "WanMint",
    summary: "WanMint 是独立的 HappyWan 工作台，不是阿里官方产品。公开页面把镜头时长、画面参考和对白或音效提示拆开填，再汇编为提示词或 API JSON。预算页把成片段数和每个可用片段的预计尝试次数分开；远程生成是另一入口。本次核对公开页面和说明，未登录、上传素材或提交生成。计算器展示的是估算，不是实际账单或当前供应商报价。",
    curatorNote: "值得借鉴的是在生成按钮之前展示两笔钱：单次尝试费和拿到可用片段的预计成本。用四段 45 秒的成片任务做验收：在每秒费率与分辨率不变时，把每段预计尝试次数从一次改成三次，单次费用不变，整单估算变为三倍。将续写、输入视频计费和促销单列，不把这些假设混入标准生成费。",
    tags: ["AI 视频", "分镜", "创作工具", "成本估算", "重拍"],
    accent: "green",
    href: "https://wanmint.com/",
    sourceName: "WanMint 官方分镜与预算工作台",
  },
] satisfies DailyCurationItem[];
