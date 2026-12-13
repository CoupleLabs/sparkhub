import type { DailyCurationItem } from "../../lib/data";

export const order = 280;
export const curations = [
  {
    id: "color-schemer-semantic-tokens",
    detail: "article",
    issueNo: "CURATION · 91",
    category: "product",
    categoryLabel: "设计工具 · 色彩系统",
    title: "Color Schemer：先给颜色分配用途，再导给 Figma 和代码",
    creatorOrHost: "Max Savin · Color Schemer",
    summary: "Color Schemer 的 Mac 和 Windows 桌面公开测试版把一枚品牌色扩展为配色和明度序列。按钮默认、悬停等状态可以按用途命名；官网的导出示例展示了命名后的 CSS 变量，并列出 Figma Variables、JSON、Swift 和 Kotlin 等去向。这是对官方产品页与示例的核对，未安装应用，也未实测跨工具导入。",
    curatorNote: "可借鉴的是让设计稿和代码共用用途名，而不只是共用十六进制色值。先为一组按钮定义默认、悬停、按下及文字四个 token，再换掉品牌色，检查用途名是否稳定、Figma 和 CSS 的映射是否一致。导出成功不代表可读性达标，仍应在实际浅色和深色背景上分别检查文字与按钮状态的对比度。",
    tags: ["色彩系统", "设计令牌", "设计交付", "Figma", "CSS"],
    accent: "green",
    href: "https://colorschemer.com/app#export",
    sourceName: "Color Schemer 官方桌面版与 token 导出示例",
  },
] satisfies DailyCurationItem[];
