# 跨展区推荐

[匹配模块](../src/lib/related-works.ts)只在服务端读取有独立详情的漫游、产品与赛事作品。[详情组件](../src/components/RelatedWorks.tsx)展示推荐理由，点击作品名进入站内详情，点击「原始材料」直达对应记录的 `href` 或 `sourceUrl`。有些原始材料是主办方结果页，不能据此推断作品可以在线试玩。

## 选择与排序

1. **编辑推荐**。在 `connections` 中填入两个收藏 ID 和一句双向都适用的比较理由。赛事使用 `projectPath`，漫游与产品使用内容 ID。比如 Duet Booth 和 CanvasComposer 都处理分开拍摄的人物，但合照的组织方式不同。
2. **同一专题**。产品按已登记的 `topicId` 对照。同专题内共同标签多的优先。
3. **具体手法**。只使用 `techniques` 中适合跨展区比较的标签，如分镜、设计交付、图像分割。「模板」不足以把截图排版与日记本联系起来。
4. **近义标签与上级分类**。在 `families` 明确列出可对照的专业标签。界面同时展示比较方向和两端原词。该表不改写检索或筛选标签。

「延伸阅读」最多四件，同级按共同标签数降序，再按馆藏登记顺序。另保留[赛事共同标签列表](../src/lib/project-index.ts)原来的四个名额和相对顺序。已在前面展示的作品不重复列出。同届作品继续通过 `EditionReturnLink` 保留返回条件。产品的同源列表也跳过已推荐的作品。

当前入口、编辑关联和候选都先用 [`bookmarkId`](../src/lib/curation-targets.ts) 解析。Veil 的旧漫游 ID 和赛事路径会得到同样的推荐，两者均不会指向自己。不同作品可以共用材料网址，例如 [Tipstat 的三件方案](../src/content/hackathon-projects/tipstat-memory-hack-2026.json)各有自己的详情。

## 七件原先没有共同标签的赛事作品

下表基于馆藏记录和其中列出的原始材料，复查的是关联依据。链接可供编辑回查，不代表本次重新实测外部网站。

| 作品和原始材料 | 复查结果 | 可对照的细节 |
| --- | --- | --- |
| [Hallucinations of the Unseen](https://www.aicreativityawards.com/results/project/AICA-24E02DA8) | 用「来源可追溯」找回「来源追溯」与「来源追踪」 | 装置用来源标签指出家族档案能回答什么。对照 [Tekton](https://github.com/tangxiya-star/Tekton) 的部件出处及 [Tipstat](https://tipstat.com/hackathon/memory-hack-2026/) 中 Chandan 的原文定位和 Rohit 的事实卡引文。 |
| [Tekton](https://github.com/tangxiya-star/Tekton) | 同一分类反向找回档案装置及两件记忆方案 | 从梁柱等部件回到图纸或照片，和从[装置回答](https://www.aicreativityawards.com/results/project/AICA-24E02DA8)回查档案一样，都把出处绑定到具体内容。 |
| [Moonlitt](https://apps.apple.com/us/app/moonlitt-moon-phase-tracker/id6444718902) | 留空 | 按时间、地点和增强现实方位规划拍摄。现有[相册专题](../src/lib/product-topics.ts)关注拍摄后找图，缺少可比较的观测规划或现场指向操作。 |
| [Common Thread](https://volt-harp-38332355.figma.site/) | 编辑首选 [Excalidraw](https://excalidraw.com/)，再按共享画布与白板补充 [FigJam](https://www.figma.com/figjam/) 和 [Kinopio](https://kinopio.club/) | 多人接力落针与共同绘图都让每次参与留下可见痕迹。白板提供投票和卡片等不同的参与方式。 |
| [Duet Booth](https://duet-booth.figma.site/) | 编辑关联 [CanvasComposer](https://guochengqian.github.io/talks/canvascomposer/) | 前者把异步拍摄的两人合成照片条，后者将人物参考分层摆位后合成。 |
| [TOKYO](https://jazz-device-04043672.figma.site/) | 用「互动叙事」找回「交互叙事」的 [BUT](https://hhhsq888-alt.github.io/Houshiqin.github.io/) | 在城里选店铺与选择故事走向都涉及观众如何决定接下来看到什么。[BUT 记录](../src/content/hackathon-projects/ai-film-frontiers-2026.json)只确认作者的构想，未核实可操作分支。 |
| [Reframe It](https://reframeit.figma.site/) | 编辑关联 [Ultramock](https://www.ultramock.io/ai-info) | 同样从现有截图出发，比较多版式并排挑选与在设备样机里调整镜头构图。 |

## 验证

[单元测试](../tests/unit.spec.ts)覆盖上述六件有推荐、一件留空，校验排序、原始材料、同一身份排除和共同标签链接兼容性。[浏览器测试](../tests/related-works.spec.ts)在 390 和 1280 像素下检查双向详情、原始材料、刷新、同届筛选状态与空列表。可在已有站点上单独运行。

```sh
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/unit.spec.ts --grep 'related works'
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/related-works.spec.ts
```
