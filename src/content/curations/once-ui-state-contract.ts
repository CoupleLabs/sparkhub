import type { DailyCurationItem } from "../../lib/data";

export const order = 470;

export const curations = [
  {
    id: "once-ui-state-contract",
    detail: "article",
    issueNo: "CURATION · 110",
    category: "website",
    categoryLabel: "设计系统 · 组件状态约定",
    title: "Once UI 3.0：给组件的状态和外观分别命名",
    creatorOrHost: "Dopler · Once UI",
    summary: "Once UI 3.0 用同一规则命名组件的当前值、初始值和状态变化回调。例如可打开的组件用 open、defaultOpen、onOpenChange，值控件用 value、defaultValue、onValueChange。外观用 variant，颜色角色用 tone，原生输入事件仍用 onChange。官方发布文说明这是一次包含破坏性变更的升级；不是 Product Hunt 榜单当天才发布。",
    curatorNote: "如果你在做一套人和 AI 都要写的控件，不妨先统一一组最小约定：让弹窗、下拉与移动抽屉都用同一组打开状态属性，把样式选择留在 variant。用同一套测试切换外观，确认按 Escape 返回焦点、点击关闭及表单提交值都不变。这是可借鉴的验收方法，不是 Once UI 已通过这些场景的结论。本条核对了官方发布文与迁移文档，未安装运行或验证迁移工具。",
    tags: ["设计系统", "组件 API", "可访问性", "前端工程"],
    accent: "purple",
    href: "https://blog.once-ui.com/once-ui/once-ui-3-0",
    sourceName: "Once UI 官方 3.0 发布文",
  },
] satisfies DailyCurationItem[];
