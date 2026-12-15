import type { DailyCurationItem } from "../../lib/data";

export const order = 370;
export const curations = [
  {
    id: "opendirector-motion-reference-retake",
    detail: "article",
    issueNo: "CURATION · 100",
    category: "website",
    categoryLabel: "开源工具 · 镜头重拍",
    title: "OpenDirector：把镜头运动和画面风格分开改",
    creatorOrHost: "ThinkFlowLab · OpenDirector",
    summary: "OpenDirector 把素材画布、时间线和 AI 助手放在同一个可编辑项目里。v0.1.8 的发布说明展示了两种镜头重拍参考：从最长 30 秒的原片提取结构参考，或用灰模重建动作和机位，再据此生成新画面。参考用于引导，不保证动作、镜头或人物身份逐帧一致。项目本地保存并不代表生成全在本机运行：所选模型服务可以收到提示词和参考素材。本次只核对发布说明与官网，未安装或生成视频。",
    curatorNote: "最值得借鉴的是把「保留动作和运镜」做成可预览的参考，而不是埋在提示词里。可以拿一段自有素材做三列：原片、运动参考、重拍结果。先让人看清参考是否抓住关键动作和机位变化，再只重拍中间镜头，按同一时间点对比动作起止、主体位置和前后接点。把原片保留为可回退版本；这是验证建议，不代表该工具已经实测通过。",
    tags: ["AI 视频", "镜头重拍", "运动参考", "灰模预演", "开源工具"],
    accent: "purple",
    href: "https://github.com/ThinkFlowLab/OpenDirector/releases/tag/v0.1.8",
    sourceName: "OpenDirector 官方 v0.1.8 发布说明",
  },
] satisfies DailyCurationItem[];
