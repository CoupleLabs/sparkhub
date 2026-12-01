# SparkHub 产品界面调研 · 2026-12-01

本轮在本地版本中从 13 款独立产品扩到 51 款，专题从 4 个扩到 14 个。新增 38 款产品，每款选择一个具体页面或操作，写清使用场景、交互过程、可借鉴处、优势和取舍，并附上独立详情和一手阅读入口。计数口径是产品研究详情，赛事作品、来源站点和普通展品另计。

## 为什么增加这 38 个案例

先用 14 个代表性需求测试已有搜索，其中 10 个找不到已建档产品。素材整理、稍后读、任务推进和表单编排各补 4 种做法；照片、播客、交付、预约、习惯和记账各补 3 种。最后回到原有需求，给脑暴补投票与列组，给日记补往年回顾与心情选择。这些词取自产品设计场景，尚无访问量数据可以据此推断需求热度。

| 专题 | 独立产品数 | 可对照的产品 | 本地真实产品图数 |
| --- | ---: | --- | ---: |
| 脑暴与协作白板 | 5 | FigJam / Milanote / Spike Notes / Kinopio / Excalidraw | 2 |
| 日记与笔记 | 5 | Day One / Daylio / RedNotebook / Joplin / QOwnNotes | 3 |
| 图像与文档处理 | 3 | PaperLens / Layerive / bg-be-gone | 1 |
| 设计与原型构建 | 4 | Episode / desigma / Magic Patterns / Kodo | 0 |
| 灵感素材与收藏库 | 4 | Eagle / Are.na / PureRef / Karakeep | 1 |
| 稍后读与订阅阅读 | 4 | Readwise Reader / NetNewsWire / wallabag / FreshRSS | 3 |
| 任务与项目看板 | 4 | Todoist / Trello / Linear / Vikunja | 0 |
| 表单与问卷设计 | 4 | Tally / Typeform / Google Forms / Formbricks | 0 |
| 相册与照片检索 | 3 | Immich / Ente Photos / PhotoPrism | 2 |
| 播客与音频播放 | 3 | AntennaPod / Pocket Casts / Overcast | 1 |
| 设计交付与版本对照 | 3 | Penpot / Figma Dev Mode / Zeplin | 1 |
| 预约与多人排期 | 3 | Google Calendar / Cal.com / Doodle | 0 |
| 习惯与每日打卡 | 3 | Loop Habit Tracker / Streaks / Habitica | 1 |
| 记账与支出预算 | 3 | Actual Budget / Cashew / Money Manager Ex | 1 |

## 几组可以直接复用的研究问题

- **怎么让人找回一份参考？** Eagle 把归档选择放到采集阶段，PureRef 让人通过空间排列比较图片，Are.na 允许同一份素材进入多个频道。做第一版时，可以拿同一张图测试“十秒内收下”和“第二天再找到”。[Eagle 扩展](https://en.eagle.cool/extensions)、[PureRef 排列手册](https://pureref.com/handbook/images/organize/)、[Are.na 连接面板](https://help.are.na/docs/getting-started/connections)
- **一张设计稿什么时候算交付？** Penpot 适合看如何读取值，Figma Dev Mode 适合看交付状态如何随对象传递，Zeplin 适合看更新后如何定位变化。研究入口应分别定位到检查器、状态和版本差异。[Penpot Dev tools](https://help.penpot.app/user-guide/dev-tools/)、[Figma 交付状态](https://help.figma.com/hc/en-us/articles/26781702258583-Dev-Mode-statuses-and-notifications)、[Zeplin Version Diff](https://support.zeplin.io/en/articles/7064453-spotting-changes-with-version-diff)
- **下次打开日记时记得什么？** 已有的 RedNotebook、Joplin、QOwnNotes 比较日期、笔记本与文件。新补的 Day One 让人按同一月日跨年回顾，Daylio 则从心情或活动进入统计。可以分别验证“想起某一年”和“想起一种体验”两条找回路径。[Day One 官方指南](https://dayoneapp.com/guides/tips-and-tutorials/on-this-day-view/)、[Daylio 统计说明](https://daylio.net/faq/activity-and-mood-statistics/)
- **脑暴如何收敛？** 在已有文档评论、空间连线和手绘草图之外，FigJam 展示投票中隐藏选择、结束后揭晓的交互；Milanote 则把已存在的卡片收进可以整体移动的列。[FigJam 投票指南](https://help.figma.com/hc/en-us/articles/9359912208663-Run-voting-sessions-in-FigJam)、[Milanote 列组](https://help.milanote.com/en/articles/10478526-columns)

## 核验与迭代

- 使用方式和平台边界以产品团队的指南、仓库或开发者商店页为依据。每条“策展手记”和“取舍”是设计分析，不能视为可用性实测或用户访谈结果。
- 新增 10 张发布方原图。NetNewsWire 官方允许评测使用的 iPhone 图明确标明版本 5，其他图片记录仓库文件、来源或许可，并随站提供相应许可文本。总体 16 款有本地图。其余案例从官方指南查看原图或阅读步骤。有些截图展示产品全貌，具体操作以链接的页面为准。
- 核对来源时把 Ente 已返回 404 的入口改成现行官网；Cal.com 的旧仓库地址现指向 Cal.diy，其托管预约页案例改用已核验的 Cal.com 产品目录。部分商店和目录限制自动请求，这些条目用可读的对应页面和发布方资料交叉核对。
- 实际复测最初的 14 个词，都可以找到至少 3 款有独立详情的产品。“灵感素材库”还命中脑暴专题的 Milanote，因为它也有素材整理标签。目录页新增按需求浏览的入口，可以直接查看专题。
- 构建后逐一核对 51 个详情静态页、14 个专题的成员链接、41 个案例的阅读链接和 16 份站内图片。桌面及手机走通检索、专题、原图、收藏和重开详情。没有执行正式站部署。

## 下一轮需要多少

如果把“每个专题至少有四种不同解法”作为下一轮覆盖目标，还差 7 款，达到 58 款即可。优先给图像处理、设计交付、预约、播客、相册、习惯和记账各补一种目前缺失的做法。比方说给预约补跨团队分配、给播客补章节定位、给记账补多人分摊。每个候选先回答“和现在三款相比，多了哪一种行为”，再决定是否收录。

同一产品的第二个页面也能增加参考价值。优先补 8–12 个目前缺少对照的过程画面，如拖动后撤销、表单分支回退、预约冲突、离线写入和空收件箱。按当前数据结构，可以先用官方操作指南补齐材料；若要让同一产品的多个页面分别检索，应给页面建立独立条目并共用产品身份。
