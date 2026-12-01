# 近一年 AI 黑客松与设计大赛补录

回扫范围：2025-12-01 至 2026-12-01（UTC，按活动或官方结果日筛选，两者不混用）。本轮是有可查一手来源的选录，不是全球赛事普查。本地候选增补 5 届、10 件。

| 届次 | 本批记录 | 一手材料与范围 |
| --- | --- | --- |
| Build Your Own AI Companion，东京 | Nihongo Quest、Tomodesk、AI Banto、Echo | [活动公开展廊](https://tokyo.aitinkerers.org/hackathons/h_jBUtvDYrxSg/showcase)的四件；不把四件视为全部提交。[结果页](https://tokyo.aitinkerers.org/hackathons/h_jBUtvDYrxSg/results)核查时仍待更新。Tomodesk 的执行数据是模拟。后续核对了作者视频的嵌入信息与播放器封面，Feed 和详情页都提供原播放器及外链。Nihongo Quest 的体验入口来自参赛团队在展廊提交的链接。 |
| GenAI Zürich | Dasko、GoCalma Redact | [主办方公布](https://www.genaizurich.ch/2026/hackathon)：总评一、二名，活动为 4 月 1–2 日。挑战奖不当总评；其余获奖作品见原页。 |
| Claude Opus 4.8 Build Day | Tekton | [Anthropic 6 月 17 日获奖报道](https://claude.com/resources/articles/meet-the-winners-of-our-claude-opus-4-8-build-day-hackathon)，以公告而非比赛日期呈现。点击模型部件查看来源是原型的设计，不是独立测绘认证。 |
| Apple Design Awards | Guitar Wiz、Moonlitt | [Apple 6 月 2 日公告](https://www.apple.com/newsroom/2026/06/apple-reveals-winners-of-the-2026-apple-design-awards/)，分别为包容性、交互的 App 获奖作品，不给跨类总名次。App Store 原页保留官方截图入口，不抓取图片。 |
| Firefly AI Fashion Lab | Edward Hollander · Runway Look | [Adobe 11 月 19 日获奖帖](https://community.adobe.com/announcements-402/meet-the-winners-of-the-firefly-ai-fashion-lab-1656907)，第一名。它是数字服装视觉概念，不是已制作成衣。 |

继续核验的来源：早期可看 [DeepMind/Kaggle Gemini 3 Pro](https://www.kaggle.com/competitions/gemini-3/hackathon-winners)、[GitLab AI Hackathon](https://about.gitlab.com/blog/gitlab-ai-hackathon-2026-meet-the-winners/)；中期可看 [Gemini Live Agent Challenge](https://cloud.google.com/blog/topics/developers-practitioners/winners-and-highlights-of-the-gemini-live-agent-challenge)、[AI Engineer World’s Fair](https://cerebralvalley.ai/e/aiewf-hackathon-2026/hackathon/gallery)、[Core77 Interaction](https://www.core77.com/posts/144496/The-2026-Core77-Design-Awards-Interaction-Winners)、[2026 Webby](https://winners.webbyawards.com/winners/websites-and-mobile-sites)、[Gemma 4 Good](https://blog.google/innovation-and-ai/technology/developers-tools/winning-entries-gemma-4-good-challenge/)；后期可看 [Meta](https://dev.meta.ai/resources/blog/meet-the-winners-of-the-meta-global-ai-developer-hackathon)、[NCDA](https://www.ncda.org.cn/dsjs/hjmd/) 和 [VACAT](https://www.vacavaca.cn/news-2026-programme.html)。名单没有项目详情时暂不录入；VACAT 往届示例与本届主赛、48 小时创作活动分开。无批量转载或自动抓取许可的页面仅作单项人工核验。

## 结构与文档同步

- README 的 WING III 原标题只写黑客松、高票；`HackathonSection.tsx` 现同时展示黑客松与设计赛事，精选不等于总榜。README 和首页展馆文字一起更新。
- README 功能 4 说默认黑客松只显示两期；实际 `HackathonSection.tsx` 仅对旧馆藏折叠，新索引另列。该批次验收时，首页按届次名找新索引，作品搜索在赛事页内。后续新增的全馆作品搜索见 [README 的赛事展区说明](../README.md)。
- `ProjectEdition` 区分举办日、举办区间和结果公布日；设计类在页面上明确标注。沿用原有 `/hackathons/` 静态路由与回退逻辑，不新增后端或全量项目客户端包。
- 奖项可带独立官方证据 URL，作品来源可以是产品页。首页仅传届次摘要，列表不传奖项证据 URL，独立详情可核对。未获授权的图片只链接原始材料。

## 验证结果

9 份索引清单通过离线导入校验，25 项单测、lint、类型检查和 Pages 路径构建通过。静态验收覆盖 15 个新页面、首页、站点地图、六条直接奖项证据和老页面保留。48 项 Playwright 用例已列出，其中 29 项需真实浏览器执行；本次未运行该部分。未推送或部署。
