import type { DailyCurationItem } from "../../lib/data";

export const v2exCurations = [
  {
    id: "paperlens-ocr-review",
    issueNo: "CURATION · 29",
    category: "product",
    categoryLabel: "开源产品 · 文档校对",
    title: "PaperLens：先定位疑似识别错误，再逐段校对",
    creatorOrHost: "fatelei · V2EX 分享创造",
    summary: "作者展示了一个本地 OCR 工作流：识别扫描稿后，单独标出待复核段落，让用户回到原图修改，再导出校对后的文字。首次需联网下载模型；v0.5.19 提供 Apple Silicon Mac 与 Windows x64 安装包，作者称 Windows 实机验证仍有限。",
    curatorNote: "自动核验的作用是把人带到可能有错的地方，而不是替人确认整份文档。保留原始识别结果和原图位置，才方便比较和撤销。",
    tags: ["本地 AI", "OCR", "人工复核", "文档工具"],
    accent: "green",
    href: "https://www.v2ex.com/t/1260950",
    sourceName: "作者原帖与版本链接",
  },
  {
    id: "layerive-image-variants",
    issueNo: "CURATION · 30",
    category: "product",
    categoryLabel: "开源产品 · 影像工作流",
    title: "Layerive：从同一张原图批量生成不同改法",
    creatorOrHost: "ljspython · V2EX 分享创造",
    summary: "作者演示了让一组提示词分别修改同一张原图，并把参考图拖到要修改的位置。作品、提示词和历史保存在本机；模型请求走自行配置的服务，可能产生费用，不等于离线生成。",
    curatorNote: "给创作者试方向时，让每个方案都从原图出发，而不是接着上次结果继续改。这样更容易横向比较，也不怕前一次失手污染所有后续版本。",
    tags: ["图像编辑", "批量影像", "创作工作流", "版本对照"],
    accent: "purple",
    href: "https://www.v2ex.com/t/1246056",
    sourceName: "作者原帖与原始仓库",
  },
] satisfies DailyCurationItem[];
