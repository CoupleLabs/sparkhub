import type { DailyCurationItem } from "../../lib/data";

export const order = 270;
export const curations = [
  {
    id: "callable-lipsync",
    detail: "article",
    issueNo: "CURATION · 90",
    category: "product",
    categoryLabel: "创作工具 · 语音角色",
    title: "Callable Lip Sync：让两个角色用同一段音频对照口型",
    creatorOrHost: "Callable · Show HN 作者 hidoba",
    summary: "Callable 把语音变成角色绑定用的动画参数，同一组帧可驱动 3D 网格和 2D 矢量脸，不是把真人视频直接改口型。官方演示用同一段对话并排跑 tiny 与 nano，并可关闭头部动作专看嘴形。nano 的标称下载量是 2.5 MB，固定需要提前看到约 160 毫秒的音频；这不是端到端延迟。tiny 可调前视，并增加眼睛、眨眼等动作。已核读原型与源码说明，未实测播放、麦克风或不同设备性能。",
    curatorNote: "值得借鉴的是先固定音频，再切换表情模型，而不是把两段不同演示放在一起比。做语音角色预览时，可用同一段含双人轮替及 p、b、m 的音频，分别检查闭唇节拍和非发言角色是否安静；同时把首次下载、音频前视、实际画音偏差分开显示。这样更容易判断是动作质量问题，还是等待时间换来的效果。",
    tags: ["口型同步", "语音角色", "浏览器推理", "A/B 对比", "WebAssembly"],
    accent: "purple",
    href: "https://research.callable.com.ai/lipsync/#compare",
    sourceName: "Callable 官方原型与 tiny / nano 对照",
  },
] satisfies DailyCurationItem[];
