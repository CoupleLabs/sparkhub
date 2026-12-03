import { defineSourceProduct } from "../../lib/source-product-record";

export const imageDeliveryCurations = [
  defineSourceProduct({
    id: "pixeltokb-file-size-check", issueNo: "CURATION · 35", name: "PixelToKB",
    sourceId: "v2ex-share-creation", topicId: "image-workflows", accent: "green",
    categoryLabel: "独立产品 · 图片压缩", creatorOrHost: "yyyh · V2EX 分享创造",
    tagline: "先核对实际字节，再给下载",
    summary: "设定文件大小上限后，工具在浏览器中重新编码 JPEG、PNG 或 WebP，再检查输出的实际字节数。只有结果达标才提供下载；保留尺寸或格式后仍达不到目标时，会明确告知。",
    strength: "用交付文件的字节数判断通过，而不是靠质量滑杆推测大小。",
    tradeoff: "达标不代表符合上传表单的尺寸、格式或元数据要求。独立的 PNG 批量优化使用另一套判断规则。",
    curatorNote: "把上传要求写成可测试的规则：要的是 20,000 字节，就用这个数字验收最后保存的文件，而不是把 20 KiB 当成同一上限。产品行为来自作者说明，本站未运行压缩。",
    tags: ["图片压缩", "浏览器处理", "文件校验"],
    href: "https://www.pixeltokb.com/how-it-works/", actionLabel: "阅读处理说明", sourceName: "PixelToKB 官方处理说明",
    discussionUrl: "https://www.v2ex.com/t/1248945",
  }),
  defineSourceProduct({
    id: "cull-xmp-handoff", issueNo: "CURATION · 34", name: "Cull",
    sourceId: "github-projects", topicId: "image-workflows", accent: "purple",
    categoryLabel: "开源产品 · 摄影选片", creatorOrHost: "jshph · Cull",
    tagline: "把选片决定交给下一款编辑器",
    summary: "作者把保留、淘汰和未标记存入 XMP 旁车文件，不改已有星级或原图。导出时另建一份快照，复制当次保留的原图与对应 XMP。",
    strength: "短期选片与长期评分是两件事；修改筛选不必覆盖上次交付。",
    tradeoff: "Capture One、Lightroom Local 与 Classic 的交接不同，不能假定所有编辑器都能读写同一套标记。作者的文档注明 Classic 插件未在实际 Classic 安装中测试。",
    curatorNote: "做素材审核时，把本次取舍、长期评分和交付快照分开保存。重新导出一批后，仍能说清上次到底交了什么。本站未运行桌面应用或验证交接。",
    tags: ["摄影选片", "XMP", "工作流交接"],
    href: "https://raw.githubusercontent.com/jshph/cull/ba20171562c118d76030f9d3c44f6aece437a929/README.md",
    actionLabel: "阅读版本化交接说明", sourceName: "Cull 固定版本 README",
    projectUrl: "https://www.getcull.fyi/",
  }),
];
