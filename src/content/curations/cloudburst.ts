import type { DailyCurationItem } from "../../lib/data";

export const order = 430;
export const curations = [
  {
    id: "cloudburst-terrain-rain",
    detail: "article",
    issueNo: "CURATION · 106",
    category: "website",
    categoryLabel: "交互实验 · 地形与水流",
    title: "Cloudburst：在浮雕地图上按住造云，松手看雨水流向",
    creatorOrHost: "andyszy（Tactile Earth）",
    summary: "这是一个可以下雨的三维地形实验。原站介绍的交互是按住让云团变大，松手落雨，再看水怎样沿地势流动。作者把它定位为互动艺术：没有模拟雨水管网和地面吸收，不能用来判断真实洪涝风险。",
    curatorNote: "可借鉴的是把地图图层变成一条可观察的因果链：在同一地形上换一个降雨点，让读者先猜水会到哪，再看变化。做历史地理页时，可以先用这种交互解释分水岭，把现代地形示意与有史料支持的古河道明确分开。不支持 WebGL 时可以给静态坡向图和文字替代。已核对原站与作者说明；云浏览器未能初始化 WebGL，未实测水流效果或手机表现。",
    tags: ["交互设计", "地理可视化", "3D 地形", "地图"],
    accent: "green",
    href: "https://tactile.earth/cloudburst/",
    sourceName: "Tactile Earth · Cloudburst 原始实验",
  },
] satisfies DailyCurationItem[];
