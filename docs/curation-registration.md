# 每日漫游独立详情的收录流程

## 新增一篇文章

1. 核对作品原始材料，按作品别名、URL 和赛事届次检查是否已收录。若文章要指向已有赛事作品或结构化产品档案，请先核对其站内地址，避免给一条漫游同时指定两种详情。
2. 在 [src/content/curations/](../src/content/curations/) 直接新建一个 `.ts` 文件。可复制 [givemotion.ts](../src/content/curations/givemotion.ts)，保留两个具名导出 `order` 和 `curations`，替换全部示例内容。普通独立详情只需提交这个文件。

```ts
import type { DailyCurationItem } from "../../lib/data";

export const order = 320;
export const curations = [
  {
    id: "example-frame-review",
    detail: "article",
    issueNo: "CURATION · 95",
    category: "website",
    categoryLabel: "开源工具 · 动效审片",
    title: "示例工具：逐帧核对镜头衔接",
    creatorOrHost: "示例团队",
    summary: "写清原作展示的能力、适用范围和核验边界。",
    curatorNote: "说明可以借鉴的设计手法和具体试验步骤。",
    tags: ["动效", "审片"],
    accent: "purple",
    href: "https://example.org/frame-review",
    sourceName: "示例团队的官方文档",
  },
] satisfies DailyCurationItem[];
```

- `order` 是唯一的正整数，数值大的批次优先。同一批次内按数组顺序展示。要排在最前面，先用 `rg 'export const order' src/content/curations` 查看现有值，再取最大值加 10。文件名、日期和 `issueNo` 均不决定顺序。
- `id` 全馆唯一，使用小写英文、数字和单个连字符分词。发布后保持不变，改标题或文件名时也保留原 ID。独立文章使用 `detail: "article"`，生成 `/curations/<id>`，收藏沿用该 ID。无独立详情的普通记录省略 `detail`。
- 填写作者或主办方、出处名称和原始 HTTPS 链接。活动记录只在有官方排期时同时填写 `eventDate`（`YYYY-MM-DD`）和 `eventSource`（HTTPS）。参见[馆藏维护规范](catalog-maintenance.md)。

## 已有赛事作品的漫游观察

如果一篇漫游解读了已经收录的参赛作品，保留它自己的稳定 ID 和策展手记，省略 `detail`。在[跨展区关联表](../src/lib/curation-targets.ts)中按漫游 ID 填写 `editionId` 和 `projectSlug`。只关联活动展廊时省略 `projectSlug`，此时漫游保留独立收藏。

`npm run test:unit` 会提示尚未关联但网址相同或名称相近的漫游与赛事作品。编辑应对照作者、项目别名和届次确认。不同获奖者可以共享主办方结果页，系统不会按网址自动合并收藏。

## 检查与撤下

依次运行 `npm run lint`、`npm run typecheck`、`npm run test:unit` 和 `npm run build`。用 `npm run dev` 打开目录，搜索标题，检查详情原文链接、收藏、刷新与画夹 Markdown 导出。检查静态产物 `out/curations/<id>.html` 和 `out/sitemap.xml` 中的地址。

安装依赖及通过 npm 启动开发、类型检查、测试或构建时，脚本会重建已忽略的 `build/curations.ts`。开发服务运行期间若新增、删除或重命名文件，另开终端执行 `npm run curations` 或重启开发服务。直接编辑现有文件中的正文无需重新扫描。扫描范围仅为该目录顶层的 `.ts` 内容文件，排除 `.d.ts`。草稿请放在目录外。

撤下独立文章时删除对应文件，或从多条记录的数组中移除该条，重新运行上述检查。确认目录、站点地图和静态详情不再包含该条。旧收藏中的失效 ID 会在读取时被过滤。已有外部链接的文章请优先保留原 ID 和地址。
