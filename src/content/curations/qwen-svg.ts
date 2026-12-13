import type { DailyCurationItem } from "../../lib/data";

export const order = 300;
export const curations = [
  {
    id: "qwen-svg-editable-motion",
    detail: "article",
    issueNo: "CURATION · 93",
    category: "website",
    categoryLabel: "研究样例 · 可编辑动效",
    title: "Qwen-SVG：把一段有声动画拆成可以单独修改的部分",
    creatorOrHost: "阿里巴巴 Qwen 团队",
    summary: "在官方茶杯样例中，绘图代码描述杯子和角色，动画代码控制抬手，文字元素显示对白，音频系数由 JavaScript 解码成声音。四部分放在同一个 SVG 文件中，但声音并不是 SVG 图片的原生能力。官方仓库公开的是研究报告、说明和样例链接；未在该仓库看到推理代码或模型权重，本次未调用生成，也未验证原片完整播放。",
    curatorNote: "可借鉴的是把动画当作可以局部修改的源文件，而不只交一支扁平视频。做一个三秒的产品动效，为产品、标题、动作及声音分别命名；把标题中的价格改一次，验证商品位置、动作节奏、声音都不变，再单独检查窄屏字幕是否溢出。交付可编辑源件与独立的 MP4；只收图的工具可用静态预览。不要把来源不明、带脚本的 SVG 直接嵌进作品站。",
    tags: ["SVG", "AI 视频", "可编辑动效", "字幕", "研究样例"],
    accent: "purple",
    href: "https://github.com/QwenLM/Qwen-SVG#one-code-file-for-visuals-text-and-sound",
    sourceName: "Qwen 官方茶杯样例：源件与渲染视频",
  },
] satisfies DailyCurationItem[];
