# SparkHub — 数字艺术与灵感策展志

> **“发现灵感，创造不凡”** — 在算法与秩序的褶皱里，收藏有温度的数字造物。

SparkHub 是一座专注于数字界面美学、先锋创客实验与生成式视觉艺术的在线文献馆与灵感策展空间。采用现代社论印刷版式（Editorial & Monograph Typography）与瑞士网格体系，融合纸张暖度与交互实验，为设计师、全栈工程师与创意写作者提供源源不断的审美张力与工程思考。

---

## 首页与产品详情

首页保留策展序厅、星盘、快捷筛选和五个展区。信源图谱中的站内链接打开来源详情，每日漫游中的已建档产品可直接进入产品页；有些大会分享与工具案例也有独立详情（例如 CanvasComposer、D20 Bench）；详情链接作者原始材料，有已核实的大会排期时另行标明。输入“记事本”等已收录的需求后，可以进入专题比较产品用途、优势和取舍。产品详情保留官方截图、出处和原站入口。`/catalog` 提供同一馆藏的紧凑检索入口。

每届赛事有独立的作品流 `/hackathons/[id]/feed`，可按标签或关键词筛选，进入作品再返回会恢复筛选。原有赛事资料地址继续可用。搜索“Spike”或“脑暴”可进入协作工具专题，按帖子标题也能找到对应产品与一手资料。

## 🏛️ 五大馆藏展厅 (Exhibition Wings)

- **WING I · 每日灵感漫游志 (Daily Curatorial Broadsheet)**
  - 持续精选设计站点、交互案例与黑客松作品。常青条目不展示日期；有一手依据的特定活动显示举办日，不把收录日当发布日期。
  - 每条列出出处并提供策展手记，新增活动可从详情查阅举办日期依据。
- **WING II · 常设数字设计馆藏 (Permanent Collection)**
  - 精选涵盖 Web、Mobile、Brand Identity、3D Spatial、Kinetic Motion、Illustration、Interaction 及 **Design Engineering（设计工程）** 的经典数字造物。
  - 搭载七大生成式几何图腾（Bauhaus、Kinetic、Topography、Prism、Orbital、Editorial、Matrix）与双向键盘导航文献灯箱。
- **WING III · 黑客松与设计大赛 (Curated Competition Archive)**
  - 旧版产品档案保留移动端 App、Web 应用、AI 系统、跨端硬件与空间计算四类平台信息。首页新版赛事索引按届次和作品检索，进入本届作品流可按标签和奖项筛选。
  - 精选 Google Devpost、ETHGlobal、Solana Colosseum、Stanford TreeHacks、Cerebral Valley、DoraHacks、VisionDevCamp 与 Anthropic 等各大平台的赛事排期（标注几月几号办、哪一期、所属平台与总奖池）。
  - 首页按日期倒序展示当年赛事。当年尚无收录时，首页显示最近三届往届赛事及其实际日期。旧赛事进入[往届归档](https://couplelabs.github.io/sparkhub/hackathons/archive)，历史详情与收藏不迁移地址。首页支持按届次名检索，也可按作品名、摘要和标签跨届搜索所有已建索引的作品。搜索结果、届次列表和作品详情均可收藏，画夹和导出的笔记包含作品详情与原始材料链接。结果公告日不是产品上线日。
- **WING IV · 算法与合成美学 (Generative Symposium / 暗房特展)**
  - 探索高维隐空间、多模态意图与生成式参数化艺术（Midjourney 概念建筑、Flux.1 美学实验、Magnific 8K 超分重构、GPT-4o 沉浸式桌面等）。
- **WING V · 灵感信源图谱 (Inspiration Source Atlas)**
  - 覆盖 App、Web、SaaS、设计系统、品牌、字体、配色、动效、设计素材、中文社区与新品及原型发现等 11 个板块的全球信源总览。
  - 巡航目标为真实产品 70%、视觉案例 20%、跨界实验 10%，按需查阅的工具与规范不计入。提供核心 12 站快速筛选、建议巡航频次（`daily` / `weekly` / `monthly` / `on-demand`）和观察要点提示。

---

## ✨ 核心策展交互功能 (Curatorial Features)

1. **全馆实时多维检索与遥测指示条 (Curatorial Telemetry Bar)**
   - 两个搜索框同步，忽略大小写与多余空格。多个词可以分别命中标题、摘要、标签等字段，例如「动效 分镜」和「分镜 动效」都能找到 givemotion。「稍后读」和「稍后阅读」进入同一产品专题。
   - 展区和分类计数随检索更新。「重置检索」清空关键词及已选标签，保留当前分类、展区、视图和收藏筛选。
2. **标签联动过滤 (Tag-based Cross-wing Filtering)**
   - 全馆卡片的标签可多选，结果需同时符合全部已选标签和关键词。再次点击可移除标签。漫游详情的主题标签会带回检索页，赛事作品流还可以叠加获奖筛选。
3. **个人策展画夹与页内收藏筛选 (Personal Curatorial Folio & Favorites Filter)**
   - 五类内容卡片均配有直观的「♡ 收藏 / ♥ 已收藏」按钮，支持在顶部「♥ 我的收藏」画夹弹窗中按类别查看和移除，亦可在主页面快捷栏一键开启「♥ 只看已收藏」页内筛选。收藏保存到当前浏览器的本地存储，刷新后恢复；存储被禁用时仅在当前页面内保留。
   - 漫游和赛事若明确关联同一作品（如 Veil），两个入口共用收藏。旧收藏在读取时合并，下次修改时保存统一标识。同一获奖名单中的不同作品仍能分别收藏。
   - **个人整理**。画夹按收藏时间倒序排列，没有时间的旧收藏保留原相对顺序。点击「备注与分组」可填写个人用途，把一件作品放入多个项目收藏夹，添加个人标签。编辑分组只改变归属，移除整件收藏会同时移除它的备注。
   - **笔记与备份**。Markdown 导出全部收藏，不受当前筛选影响，分别标出个人备注和已有的漫游策展手记。JSON 备份含收藏 ID、时间、备注、分组和个人标签，不含馆藏原图。导入支持版本 1 和旧版 ID 数组，确认后替换本机画夹。校验或写入失败时保留原数据。只在当前页面暂存时，请在刷新前备份。
4. **快捷浏览控制栏、URL 状态同步与渐进式展陈 (Quick View Bar, URL Sync & Progressive Disclosure)**
   - **展区聚焦切换**：支持在「全部展区」与单一展区（每日漫游、常设画廊、极客造物、算法美学、信源图谱）之间一键切换，避免长页面信息过载。
   - **三种视图**。舒适视图便于阅读策展手记，紧凑列表适合快速浏览，画廊视图（`view=gallery`）优先展示有截图、图解或演示的材料。切换视图保留当前搜索、标签与收藏筛选。
   - **URL 查询参数同步**。搜索词（`q`）、多选标签（重复的 `tag`）、当前聚焦展区（`wing`）、只看收藏（`fav`）、视图密度（`view`）与各馆子分类同步至 URL。分享链接可复用筛选条件，收藏内容仍取自接收者自己的浏览器。
   - **默认精简展示与按需展开**：「全部展区」默认优先呈现各馆精选条目（漫游志 6 条、常设馆藏 6 件、信源图谱 12 站），可按需展开；赛事优先展示当年索引，跨年暂无新内容时显示最近三届；完整往届可在归档查看。
5. **深色暗房 / 浅色纸本双主题模式 (Dark & Light Theme Mode)**
   - 支持一键切换浅色「暖羊皮纸」与深色「黑曜石暗房」主题，自动同步系统 `prefers-color-scheme: dark` 偏好并持久化至 `localStorage`（`sparkhub:theme`），首屏内联脚本保障零闪烁渲染。
6. **独立产品详情页与赛事专区 (Dedicated Product & Hackathon Pages)**
   - 彻底超越浅层弹窗，为每个黑客松高票产品构建**全功能独立详情页 (`/products/[id]`)**，详实呈现产品机制、解决痛点、交互亮点、赛事背景与技术栈，并提供显著的**直达产品主站体验 (Official Site ↗)** 按钮、仍公开可访问的 GitHub 仓库入口、主题切换、画夹入口与产品直接收藏能力。
   - 提供**赛事期数专属页面 (`/hackathons/[id]`)**。已建立索引的赛事可按关键词和标签筛选；有经核实的获奖条目才提供奖项筛选，参赛作品有独立页面 (`/hackathons/[id]/projects/[slug]`)，并按共同标签推荐类似项目。
7. **统一文献详情灯箱 (Curatorial Dossier Modal)**
   - 为部分每日文献、灵感漫步及 AI 特展提供快速预览；黑客松作品标题优先打开独立详情。灯箱提供深度评述、学术引文一键复制、原站直达链接与画夹收藏。复制成功以剪贴板写入完成为准；权限拒绝或接口不可用时提示失败，并提供可选择的引文文本。
   - 详情与画夹使用原生模态对话框：打开后焦点进入弹窗，背景不可交互，关闭后返回触发元素；支持 Esc、关闭按钮和遮罩关闭。
   - 常设馆藏灯箱支持左右方向键切换，小屏下正文可滚动，顶部导航和关闭按钮始终可见。
8. **灵感漫步 (Serendipity Roulette)**
   - 顶部导航栏从每日漫游与 AI 特展随机抽选，不会把已归档的赛事重新带回首页推荐。
9. **跨展区延伸阅读**
   - 漫游、产品与赛事作品详情按编辑关联、专题、具体手法和相近标签提供对照，附比较理由及原始材料。关联不足时留空，详见[七件作品的复核记录](docs/related-works.md)。

---

## 🛠️ 技术栈与视觉系统 (Tech Stack & Visual System)

- **框架**: Next.js 16.3 (Turbopack, App Router, Static Export `output: 'export'`)
- **运行时**: React 19 (RSC 服务端组件页脚与详情页 + Client Island 策展交互层)
- **样式系统**: Tailwind CSS v4 (`@theme inline` 原生设计规范与博物馆矿物色彩令牌)
  - `#F6F2E9` 暖羊皮纸基底 (Alabaster Parchment)
  - `#C8432B` 策展朱砂 (Curatorial Vermilion)
  - `#4A3BC2` 皇家群青 (Royal Ultramarine)
  - `#245E47` 孔雀石绿 (Malachite Green)
  - `#B87B18` 典藏赭金 (Archive Ochre)
  - `#141312` 黑曜石暗房 (Obsidian Darkroom)
- **字体与版式**: 现代社论 Serif (`Instrument Serif` / `Playfair Display` / `Songti SC`) + 无衬线 (`Inter` / `PingFang SC`) + 馆藏等宽编号 (`JetBrains Mono`)
- **语言**: TypeScript (全链路类型安全)
- **自动化部署**: 推送 `main` 或 `master` 分支，或手动执行工作流时，GitHub Actions (`.github/workflows/deploy.yml`) 读取 GitHub Pages 的站点地址和路径，构建并发布至 [https://couplelabs.github.io/sparkhub/](https://couplelabs.github.io/sparkhub/)。

---

## 🚀 快速开始 (Getting Started)

### 开发环境启动

```bash
npm run dev
# 或 yarn dev / pnpm dev / bun dev
```

在浏览器中打开 [http://localhost:3000](http://localhost:3000) 即可漫游画廊。

### 质量检查与构建

```bash
# 代码规范检查
npm run lint

# TypeScript 类型检查
npm run typecheck

# 核心逻辑单元测试
npm run test:unit

# 生产环境静态打包构建
npm run build
```

### 浏览器回归检查

```bash
npm ci
npx playwright install chromium
npm run test:e2e
```

已有 Google Chrome 时也可用 `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e`，无需另行下载 Chromium。

测试使用独立浏览器上下文，不修改日常浏览器的收藏。覆盖搜索与分类计数、收藏刷新、弹窗焦点和小屏滚动，以及实际 Markdown 下载、剪贴板内容和失败反馈。默认复用 `http://127.0.0.1:3000` 的本地服务，没有服务时自动启动；可设置 `PLAYWRIGHT_BASE_URL` 测试已启动的构建预览。失败记录与下载样例位于被 Git 忽略的 `test-results/`。

---

## 内容维护与扩容

先用[信源巡查与候选审核](docs/editor-inbox.md)收集待核实线索。编辑工作文件保存在本地 `.sparkhub/`，静态构建只读取正式馆藏。

用 `npm run --silent evidence -- queue` 查看待复查来源，按[证据维护指南](docs/evidence-review.md)区分网络响应和人工核验、保存获准使用的材料并校验副本。命令不会自动更改或下架馆藏。

新增普通漫游详情只需在 `src/content/curations/` 中添加一份内容文件，声明批次顺序 `order`、条目 `id` 和 `detail: "article"`。开发和构建脚本自动注册批次，收藏 ID 从馆藏派生。开发服务已启动时，新增或删除文件后运行 `npm run curations`。详见[漫游收录流程](docs/curation-registration.md)、[馆藏维护与架构评估](docs/catalog-maintenance.md)和[黑客松作品导入规范](docs/hackathon-project-index.md)。

## 📄 许可与声明

© 2024–2026 SparkHub Curatorial Archive. All rights reserved. Form follows poetics.
