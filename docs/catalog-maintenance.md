# SparkHub：馆藏维护与架构评估

## 保留静态站，先解决内容增长

当前沿用 Next.js App Router 静态导出和 GitHub Pages。产品与活动详情在构建时生成 HTML，不需要数据库才能继续收录；部署、SEO 路由和静态收藏行为不变。这个结构适合目前人工策展的小批更新。日期误读并非部署停更：旧刊头和 18 条漫游记录共有一个固定日期。

以下尺寸为改版前的构建记录。当时首页的 `ExhibitionClient.tsx` 加载五个展区；`filters.ts` 直接引用各个全量数据模块。首页虽默认只渲染 6 条漫游，展开按钮只减少初始 DOM，并不会把完整数据从搜索 JS 中去掉。详情灯箱已切分组件代码，但组件按需加载不代表其内容已切分。基于本次 /sparkhub 生产构建，首页 HTML 约 190 kB，10 个直接引用的 JS 文件合计约 757 kB（分别 gzip 后的总和约 232 kB），CSS 约 79 kB（gzip 约 11 kB），静态 HTML 共 31 页。这是构建产物尺寸，不是网速、浏览器运行时间或一次优化前后对比。

首页和独立目录现在共用 `ExhibitionClient.tsx` 的五个展区与检索。首页使用原版策展序厅，`/catalog` 使用紧凑检索刊头。

### 推荐顺序

1. **按批次维护内容。** 新增记录按[漫游收录流程](curation-registration.md)放入 `src/content/curations/`，批次用 `order` 排序，文件名日期仅用于维护。详情清单与可收藏 ID 已从内容派生，构建时校验路由和引用。后续拆分旧记录和活动作品时继续保留已有路由、ID 和浏览器收藏。
2. **再拆首屏与搜索。** 首屏只交付精选摘要；专题和详情继续预渲染，全文索引在首次搜索或展开专题时才加载。相同作品跨展区应共用同一个 ID，活动和参赛作品用关联链接而非复制全文。量化首屏压缩 JS、搜索响应和移动端实际加载再选择分页或分片；现在没有理由为了容量上后端。只有确有登录同步、多编辑器工作流等需求再加服务。
3. **把发布验证放进流程。** 当前 Pages 工作流会跑 lint、类型、单测和构建，尚未运行实际浏览器套件。日期、主题、窄屏、收藏和搜索跨展区测试通过后再发布；发布后确认对应提交及公开站。每轮优先核验少量真正值得拆解的条目，不追数量。

## 记录规范

- 常青站点与工具不虚构发布日期；活动只有在主办方明确给出日期时才提供 `eventDate` 和 `eventSource`。当前漫游仅用单日字段；多日活动在正式活动实体使用开始/结束字段，切勿拿报名截止或评奖公告替代举办日。
- 新记录以原始作品或官方展廊链接为准，说明具体可借鉴之处；区分参赛原型、获奖和正式产品。新增前按 URL、项目别名与活动届次去重；历史中泛入口链接和未经核实的获奖/票数是后续核查清单，不将它们当作新版验证成果。
- 本批示例：[HOVERSTAT.ES](https://www.hoverstat.es/about/) 是常青档案；[VexoHacks](https://vexohacks.devpost.com/) 标注实际举办日并链接[作品展廊](https://vexohacks.devpost.com/project-gallery)；[Veil](https://devpost.com/software/veil-6nywez) 标为获奖参赛原型而非商用产品。

## 本轮发现的文档与实现差异

- README 的展馆 I 写成“每日”自动采撷，并使用“6 期”；`src/lib/data.ts` 实际为静态记录，`DailyCurationsSection.tsx` 是按条展示，网站本身无采集任务。改为持续收录与“6 条”，不暗示站点自己每天生成一期。
- README 将展馆 III 描述为“完整收录”；`src/lib/hackathons.ts` 含人工选编的赛事和产品，不是完整的参赛索引。改为“精选”。
- README 只描述推送 `main` 触发部署；`.github/workflows/deploy.yml` 还监听 `master` 和手动触发。已补齐说明。

## 新品和原型发现渠道

- [Product Hunt 每日榜](https://www.producthunt.com/leaderboard)按太平洋日期统计，[Show HN](https://news.ycombinator.com/show)与 [Show HN New](https://news.ycombinator.com/shownew)分别用于看有讨论的作品和新发布的原型。榜单和作者讨论仅作发现线索，保留可核对的作品链接。
- 用 [Uneed](https://www.uneed.best/) 补独立产品、[GitHub Trending](https://github.com/trending) 补开源实现、[Hugging Face Spaces](https://huggingface.co/spaces) 补可试玩 AI 原型。设计案例仍沿用已有 Awwwards 等来源。常青发现渠道不显示发布日期，不承诺逐站逐日抓取。
- 本批：[bg-be-gone 作者讨论](https://news.ycombinator.com/item?id=50711166) → [源码说明](https://github.com/cristeigabriela/bg-be-gone)与 [v1.2.0](https://github.com/cristeigabriela/bg-be-gone/releases/tag/v1.2.0)；[Episode 发布讨论](https://www.producthunt.com/products/episode-2) → [产品演示](https://www.useepisode.com/)。产品卡不继承榜单日期、名次或演示数据。
