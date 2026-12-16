import type { DailyCurationItem } from "../../lib/data";

export const order = 380;
export const curations = [
  {
    id: "openpencil-fig-design-preflight",
    detail: "article",
    issueNo: "CURATION · 101",
    category: "product",
    categoryLabel: "开源设计工具 · 交付验收",
    title: "OpenPencil：不开编辑器，也能检查设计稿",
    creatorOrHost: "Danila Poyarkov 与 OpenPencil 贡献者",
    summary: "OpenPencil 是可打开和保存 .fig 文件的开源设计编辑器。官方 CLI 支持不启动桌面应用就读取文件、查询节点、检查设计问题，并把结果输出为 JSON；需要写入的脚本可以指定另一个输出文件。官方也明确提醒，复杂设计稿即使不做编辑，保存后再用 Figma 打开也可能和原稿不同。本次核对了官方文档与源码仓库，未运行 CLI 或实测往返兼容性。",
    curatorNote: "最值得借鉴的是把「先检查、再写副本」变成设计交付流程。可以选一份同时含浅色、深色和嵌套组件的小稿，在交付前让检查列出未绑定变量的颜色和对应图层；让人先判断哪些是遗漏、哪些是有意例外。需要修正时只写副本，再回 Figma 对比两种模式、组件覆盖和字体。节点能读出来，不等于文件往返后长得一样。",
    tags: ["设计稿验收", "Figma", "设计变量", "命令行", "开源工具"],
    accent: "purple",
    href: "https://openpencil.dev/developers/",
    sourceName: "OpenPencil 官方：CLI 检查、导出与脚本",
  },
] satisfies DailyCurationItem[];
