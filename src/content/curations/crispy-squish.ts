import type { DailyCurationItem } from "../../lib/data";

export const order = 320;
export const curations = [
  {
    id: "crispy-squish-pressure-release",
    detail: "article",
    issueNo: "CURATION · 95",
    category: "website",
    categoryLabel: "交互设计 · 3D 触感",
    title: "脆皮捏捏：松手可以回弹，捏出的形状留下来",
    creatorOrHost: "royluo（GitHub：luogao）",
    summary: "这是一个浏览器 3D 解压玩具。长按可从指尖附近逐步剥开脆壳；软芯露出后，揉捏留下压痕，拖动空白处可以翻面。根据作者说明，松手后的抖动是在变形后的形状上叠加的，不是把玩具恢复成原样。网页版和微信小游戏共用捏压逻辑。",
    curatorNote: "做触感交互时，把持续的「形状状态」和短暂的「释放反馈」分开。可以先在同一处捏两次，再翻面转回来，最后点击换新：前两步应该保留原来的痕迹，只有换新才清空。这个顺序比单测一段漂亮的回弹动画更容易看出反馈和状态是否矛盾。",
    tags: ["交互设计", "3D", "网页玩具", "创意编程", "触感反馈"],
    accent: "purple",
    href: "https://luogao.github.io/crispy-squish/?toy=peach",
    sourceName: "royluo 原作：网页版奶桃软糖",
  },
] satisfies DailyCurationItem[];
