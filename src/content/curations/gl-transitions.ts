import type { DailyCurationItem } from "../../lib/data";

export const order = 450;

export const curations = [
  {
    id: "gl-transitions-preview-export",
    detail: "article",
    issueNo: "CURATION · 108",
    category: "website",
    categoryLabel: "开源工具 · 转场设计",
    title: "GL Transitions：让预览和导出用同一份转场定义",
    creatorOrHost: "GL Transitions 开源社区",
    summary: "这个转场展廊把两张画面和 0–1 的进度交给小型 shader，再由宿主负责读图、尺寸和合成。转场可以声明参数、预览帧位置和所需的额外纹理；项目提供逐转场的跨后端兼容性记录。预览值只是挑封面的位置，不会改变实际渲染。",
    curatorNote: "做剪辑器时，先给编辑器预览和导出共享一份转场 ID、参数与进度定义。拿两张带透明边的测试图，对照 0%、50%、100% 三帧：起止不得混进另一张图，中间帧检查透明边和裁切。再用兼容性表决定哪些效果能导出，不能导出的在选用前标明。这里依据公开规范，不代表已实测各端像素一致；复用代码前逐项核对作者与许可证。",
    tags: ["动效", "转场", "视频编辑", "WebGL"],
    accent: "purple",
    href: "https://gl-transitions.com/gallery",
    sourceName: "GL Transitions 官方展廊",
  },
] satisfies DailyCurationItem[];
