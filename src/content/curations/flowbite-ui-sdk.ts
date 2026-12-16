import type { DailyCurationItem } from "../../lib/data";

export const order = 400;
export const curations = [
  {
    id: "flowbite-ui-sdk-action-contract",
    detail: "article",
    issueNo: "CURATION · 103",
    category: "website",
    categoryLabel: "开源工具 · AI 界面交互",
    title: "Flowbite UI SDK：让人和 AI 共用同一个控件",
    creatorOrHost: "Flowbite（Themesberg）· UI SDK 由 Vercel Labs 开发",
    summary: "Flowbite 的官方示例把真实按钮包在 UI SDK Web Component 内，保留普通点击，同时用 snapshot、query 和 act 暴露已注册控件的状态与动作。文档示例采用 0.1.0-beta.17。「Save changes」示例只更新页面上的反馈文字，不演示真实持久保存，也不是由模型生成整张界面的协议。",
    curatorNote: "最值得借鉴的是让 AI 调用和手动点击共用控件的业务逻辑，而不是另写一套模拟点击。在作品编辑器里，可先做一个安全的小练习：给「展开导出预览」一个稳定 ID，测试鼠标与代理两种入口是否得到相同状态；真正提交导出仍走应用现有的权限与确认流程。组件注册和动作描述本身不能代替这些检查。这里只核对了官方示例，没有连接模型或真实保存接口。",
    tags: ["交互设计", "AI Agent", "Web Components", "状态与动作", "开源工具"],
    accent: "purple",
    href: "https://flowbite.com/docs/getting-started/ui-sdk/",
    sourceName: "Flowbite 官方 UI SDK 指南：按钮、状态与动作",
  },
] satisfies DailyCurationItem[];
