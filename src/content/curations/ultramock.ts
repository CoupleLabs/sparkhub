import type { DailyCurationItem } from "../../lib/data";

export const order = 240;
export const curations = [
  {
    id: "ultramock",
    detail: "article",
    issueNo: "CURATION · 86",
    category: "product",
    categoryLabel: "设计工具 · 产品演示",
    title: "Ultramock：把不同设备的录屏放进同一个镜头",
    creatorOrHost: "ULTRAFORM LTD · Ultramock",
    summary: "Ultramock 在浏览器中把现有产品截图或录屏制成样机图和演示视频，不负责生成产品界面。按官方说明，自定义场景可在单镜头中放入最多四台设备，各自使用不同的图片或视频，并单独调整位置和动作。可直接在时间轴编辑；连接付费 MCP 时，助手修改会出现在打开的编辑器里，用户可以恢复到修改前。本站核对了官方说明，未测试编辑器、导出或 MCP。",
    curatorNote: "做跨端发布视频时，可以用一个镜头展示手机发起、桌面接续，而不是两张互不相干的漂亮样机。让每台设备保留独立素材和进入时点，再用一条总时间轴对齐：换一端的录屏不必重做整个镜头，观众也看得出两个端之间发生了什么。",
    tags: ["产品演示", "3D 样机", "时间轴", "可编辑", "Product Hunt"],
    accent: "purple",
    href: "https://www.ultramock.io/ai-info",
    sourceName: "Ultramock 官方：素材、镜头与导出说明",
  },
] satisfies DailyCurationItem[];
