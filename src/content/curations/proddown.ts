import type { DailyCurationItem } from "../../lib/data";

export const order = 390;
export const curations = [
  {
    id: "proddown-paused-incident-brief",
    detail: "article",
    issueNo: "CURATION · 102",
    category: "website",
    categoryLabel: "交互案例 · 故障演练",
    title: "PRODDOWN：让值班演练先读题，再计时",
    creatorOrHost: "PRODDOWN（Show HN 发布账号：dmccrevan）",
    summary: "PRODDOWN 把三场模拟故障做成一轮网页谜题。进入第一题后可以先读告警、浏览服务拓扑，计时仍是 00:00；主动开始后，节点才开放诊断和候选操作，同一界面会显示剩余错误预算。我们在云浏览器核验了读题、开始和查看节点三个步骤，未打完整轮，也未验证它是否能预测真实值班表现。",
    curatorNote: "值得借鉴的不是给排障加倒计时，而是把理解题目和操作考核分开。做训练工具时，可以先展示用户症状和服务关系，等学员点「开始」再展开节点证据；演练中还应能随时回看原告警。真实值班看板不应把关键证据锁在计时之后。这里的数字是游戏反馈，不是真实故障记录。",
    tags: ["交互设计", "故障演练", "系统拓扑", "值班训练", "Show HN"],
    accent: "purple",
    href: "https://proddown.io/",
    sourceName: "PRODDOWN 原作：每日模拟值班谜题",
  },
] satisfies DailyCurationItem[];
