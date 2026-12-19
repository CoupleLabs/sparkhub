# 黑客松作品索引

流程：允许的 API、公开许可数据或主办方提供的导出 → 人工审查与原创摘要 → 规范 JSON → 赛事页（摘要索引）与作品页（静态正文）。首个试点 VexoHacks 是人工核验的精选样本。没有爬取 Devpost、转载图片或冒充 Top N。展廊默认顺序、投票、总评排名与赞助方奖项是不同字段，不互推。

- [Devpost 服务条款](https://info.devpost.com/legal/devpost/terms-of-service)限制抓取。不要写针对它的爬虫或绕过限制。自动化只接已经明确许可的 API、开放数据或获授权的主办方导出。即使能读取公开网页，也不等于可以批量转载项目文本或图片。
- 使用 `npm run --silent import:hackathon -- reviewed-edition.json > reviewed-normalized.json` 检查规范化本地 JSON；验证后再将数据纳入 `src/content/hackathon-projects/`，在 `src/lib/project-catalog.ts` 注册。先和现有届次、项目来源 URL、别名去重。导入工具不联网、不写站点、不自动发布；拒绝额外字段，比如参赛人邮箱、联系方式或完整注册导出。
- 摘要与策展手记分别写。排名只有明确的总评名次才填 `overallRank`；赛道奖只填具体名称。没有证据便不显示。有完整公开展廊就链接，不把精选数当总投稿数。页面内搜索只搜收录作品，不假装在查询展廊未录入的项目。
- 截图只有确认有许可才把本地文件加入 `public/project-previews/`，并注明替代文本、作者/出处、授权 URL。没有可展示的原图时，保留文字与原始材料链接。已核对可嵌入的作者 YouTube 演示可通过 `youtubeDemoId` 使用官方播放器；同一作品有截图时优先展示截图。
- 新赛事结果与作品标记的 URL 固定。手机与桌面验收搜索、标签、奖项、详情、原文链接、跨作品推荐及返回筛选；旧 `/products/[id]` 链接、收藏数据仍保留。馆内现有黑客松作品标题优先直达旧产品详情。
- 文档与实现差异：README 策展功能 6 原只说明旧 `/products/[id]`，README 策展功能 6I 还写黑客松作品标题使用详情灯箱；现 `HackathonSection.tsx` 标题直达原有产品详情，试点另外使用 `/hackathons/[id]/projects/[slug]`。更新 README 对应策展功能说明。全馆随机抽选仍允许快速预览，不是作品列表入口。

本地候选：VexoHacks 展廊当时显示 83 份提交，本批只收录 6 件（总评前三及其他经核实的获奖/参赛项目）。2 项导入校验测试、17 项单测、lint、类型、Pages 路径生产构建与七条新增静态路由、站点地图及内部资产检查通过。桌面/手机 Playwright 已登记未实际验收；本候选未推送、未上线。

## Google Gemma 硬件黑客松：从官方清单批量读入

- 来源：[Google AI Edge 官方仓库快照](https://github.com/google-ai-edge/litert-samples/blob/a5ad6a69e782782af24e6b40c0e94f9ae054a099/community/gemma-hardware-hackathon/README.md#3-community-projects-using-litert--litert-lm)，Markdown blob `3bf7012e69da087b97f17b1e310c36ed6e14edef`，仓库 [Apache 2.0](https://github.com/google-ai-edge/litert-samples/blob/a5ad6a69e782782af24e6b40c0e94f9ae054a099/LICENSE)。可用 `git show <commit>:community/gemma-hardware-hackathon/README.md > organizer-readme.md` 从官方检出导出这一份，再执行 `node scripts/read-gemma-project-table.mjs organizer-readme.md > pending-projects.json`。脚本不请求项目链接、不复制原摘要、不会写正式馆藏。源结构变化或重复条目时停止，待人工审查。
- 抽取结果 29 个公开 LiteRT 项目、25 个演示或展示原链接、4 个奖项。这不是活动全部投稿或总榜。本站候选只上线前审查了 6 个作品的原始资料，写入原创摘要、标签与策展分析；其中 4 个仅链接主办方所列的演示，未验证播放或取得图片转载授权。Chora 的两个展示网址不一致，暂只链接项目代码仓库。
- Gemma 试点时首页只接收届次摘要。现在检索、查看作品收藏或在画廊中浏览赛事时会按需加载静态作品索引。除名称、届次、摘要、标签、站内路径及原始材料链接外，索引还带有可用的演示链接和预览出处。完整的策展分析保留在详情页。Gemma 清单按钮明确列出范围，避免沿用适用于 VexoHacks 的“官方完整展廊”。

此候选有 22 项单测通过（5 项源解析及导入、17 项既有单测），lint、类型和 /sparkhub 生产构建通过；验收了 7 条新增静态路由、首页数据边界、详情链接和站点地图。桌面与移动流程登记在 42 项 Playwright 清单中，未运行真实浏览器；没有发布动作。

## 跨赛事对读：从一张照片拆出多个物件

- OtaghDB（Toronto HuskyHack）和 Capy Kondo（AIE Code Summit）来自两个不同赛事，分别将多物件识别做成收纳盘点和二手草稿。各自保留编辑介绍、来源与相同的可检索标签，类似作品可双向打开。
- AIE 官方展廊核查时显示 81 个作品；Toronto 只链接公开活动和开发者参赛记录，不冒充完整展廊。两件都不标结构化奖项或名次。无获奖证据的届次不显示奖项筛选，旧筛选参数不应隐藏唯一作品。
- OtaghDB 保留原始 GIF 链接，并按[作者仓库的 MIT 许可](https://github.com/A-Shalchian/otaghdb/blob/e07db5ed1bcb52d676ea25a154692b48b612a820/LICENSE)展示该 GIF 的静帧；图注注明作者和截帧来源。Capy Kondo 保留提交页链接。无奖项时，原项目链接不再写成“奖项依据”。
- 文档与代码差异：README 的 WING III 原把所有展陈说成最高票或特等奖，实际 `project-catalog.ts` 包含未获奖或未核实的精选作品，现改为区分旧馆藏与新索引。README 功能 6 更新为仅有已核奖项才显示奖项筛选，和 `EditionProjects.tsx` 对齐。
- 本地验证：两份作品清单通过导入校验，23 项单测、lint、类型和 Pages 路径生产构建通过；检查了 4 个新页面、首页入口、双向链接、原始 GIF 链接、站点地图、资产以及旧路由。45 项 Playwright 用例可列出，其中 27 项需要真实浏览器；本轮未完成桌面和移动浏览器验收，未推送、不算上线。

- [近一年 AI 黑客松与设计大赛补录](competition-scan-2026-12-01.md)：5 届、10 件候选，区分举办日与结果日。

### Tipstat Memory Hack：结果页与作品链接

2026 年 11 月 28 日，班加罗尔。[主办方结果](https://tipstat.com/hackathon/memory-hack-2026/)在同一页面公布总评前三与设计摘要；十组现场演示不代表总榜前十已经公开。只收录前三的可核实设计，作者后缀为编辑描述，无可核实公开演示或单独作品页。该批条目用不同的总评名次区分，且作品来源与奖项依据均指向这份结果页；不放松跨届作品去重。

### robo.innovate 2026：同一结果页上的不同类别奖

TUM 的结果文章同时给出多个项目的独立简介和奖项。主办方若只提供这一份结果页，导入校验也允许同届、不同具名类别奖共用它，前提是作品来源和奖项依据都指向该页；同名类别、普通产品共用链接或跨届重复仍不允许。类别奖不因此变成总评名次。没有直接作品页时，用主办方原文作为来源；有公开作者演示时保留具体演示链接，不复制画面。

### Slapjam #3：总评并列与主题奖

[主办方](https://slapjam.ai/jams/slapjam-3/)和 [itch.io](https://itch.io/jam/slapjam-ai-3/results)都列出 387 件获评作品。结果于 2026 年 12 月 7 日 15:00 UTC 结束评审，不替代 11 月 28–30 日的活动日期。六件入选作品均有独立作者页，未取得截图转载许可，未标为实机试玩。最佳主题奖与总评第四并列在 Inklination 的奖项说明中分开写明。

总评并列用显式 `tied: true`；相同名次只在各条均标记并列、依据是同一结果页、且原作 URL 不同的情况下接受。未经标记的重复名次仍拒绝。

### 巴黎 Physical AI Builders Day：异步绘图与回合边界

[主办方展廊](https://paris.aitinkerers.org/hackathons/h_14jiVuBIOdE/showcase)将 Thibault Hervier 的作品列为 Finalist，标题写作「Pictonagent feat. Reachy Mini」；正文和作者仓库使用「Pictionagent」，馆藏沿用作者拼写。它没有总评名次，也不计入已核实获奖筛选。展廊列出的两项赛道奖不变；云端直接请求参赛详情遇到 403，不视为失效，条目的主要来源使用可访问的作者代码。

[绘图命令](https://github.com/funwithagents/pictionagent/blob/541ef30cd80efbfdcee228dab71d22c76e587f03/src/pictionagent/commands.py#L225-L265)在等待绘图结果之前记录回合状态；[作者测试](https://github.com/funwithagents/pictionagent/blob/541ef30cd80efbfdcee228dab71d22c76e587f03/tests/test_commands.py#L411-L444)覆盖结束回合和迟到结果不进入下一局。这里只审读代码和测试，没有运行作者硬件、游戏或验证视频播放。演示仅外链，不转载截图。

### 尚在征集的比赛

有主办方规则、开放与截止时间但没有赛果时，使用 `kind: "open-call"`。索引卡片直接打开详情，不生成空作品 Feed，也不计入馆藏作品数。`date` 是征集开放日；带时区的截止时刻和各报名方向放在 `call` 下。中国—欧盟电影节条目以 [中英文官方公告](https://www.eucnff.com/ai-cinema/call-for-entries/) 为据；电影报名链接和产业创新申报链接分开，提交前的展映授权紧邻电影入口。

### 1BFS AI Film Award 2027：入围与赛果不同

[主办方投票片单](https://aifilm.1billionsummit.com/)和 [WAM 12 月 17 日片单报道](https://www.wam.ae/en/article/c3spu3l-billion-followers-summit-announces-shortlisted)交叉核对。按官方赛程的 2026 年 12 月 15 日入围与投票阶段建档；保留 2027 届次，主站按实质阶段日期归入 2026。新增 `dateBasis: "shortlist"`，活动首页、归档、详情与 Feed 明确显示「入围公布」，不显示「举办」或「结果公布」；原有日期口径不变。只精选两部，完整 10 部链接主办方。作品原链分别核对 YouTube oEmbed 标题与 Vimeo 页面；未确认全片播放，不嵌入媒体或转载剧照。
