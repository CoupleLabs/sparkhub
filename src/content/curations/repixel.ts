import type { DailyCurationItem } from "../../lib/data";

export const order = 330;
export const curations = [
  {
    id: "repixel-restoration-compare",
    detail: "article",
    issueNo: "CURATION · 96",
    category: "website",
    categoryLabel: "开源工具 · 图片修复",
    title: "RePixel：分屏放大，辨认修复与生成的细节",
    creatorOrHost: "juansebsol",
    summary: "RePixel 是用 Rust 写的本地图片放大和修复工具。项目提供原图、增强、分屏与并排视图，可缩放查看，批量导出不覆盖原件。作者用一张模糊人像展示了 Fine detail 的效果，并明确指出发丝、皮肤和蕾丝细节有一部分是模型新画的，不是从原图找回的。模型权重需另行下载，许可也与应用源码分开。此次核对了项目文档和 v0.3.0 发布页，未安装应用或实测增强质量。",
    curatorNote: "做修图产品时，可把普通放大和生成式补细节分开命名，保留原件并提供同位置、同倍率对照。用三张自制素材验收：压缩人像看五官有没有被改写，商品图检查商标纹理，带小字的截图核对字符。只凭变清晰不算通过。如果原图没有足够信息，就把新细节标成生成结果，不标成还原。",
    tags: ["图片修复", "放大", "分屏对照", "视觉一致性", "开源工具"],
    accent: "purple",
    href: "https://github.com/juansebsol/re-pixel#example",
    sourceName: "RePixel 作者文档：放大示例与适用边界",
  },
] satisfies DailyCurationItem[];
