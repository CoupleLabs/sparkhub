# 赛事归档与链接核查，2026-12-01

- 本轮归档改造时，首页赛事区只接收本年摘要，按结束日或公告日倒序排列，年份随静态重建更新。后续版本在当年无收录时，首页展示最近三届往届赛事，完整往届仍按年归档。旧届次在 `/hackathons/archive` 按年分组；8 个 2024 届次和 20 个历史详情路由保留。收藏与旧项目 ID 不变，首页随机推荐不再抽取旧黑客松记录。
- 核查范围为馆藏数据（`src/content`、`data.ts`、`hackathons.ts`、`sources.ts`）中 209 条去重公开 URL。记录见 [链接台账](link-audit-2026-12-01.tsv)。可获取页面不表示登录区、交互或视频播放已验证。
- 20 个旧项目的 GitHub 仓库地址返回公开 404，从展示移除链接，不断言项目被删除或仓库从未存在。另换 6 个可核实的新地址，包括 [Gemini 2024 正式结果](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-api-developer-competition-winners/) 与 [ETHGlobal Bangkok 2024](https://ethglobal.com/events/bangkok)。
- 49 个受限、超时或仍无法确认的地址未据此删除。Apple 产品和 Tokyo 作品等 6 个直接请求受限的地址可从官方父页点进；不把网络环境限制等同于 404。
- 文档同步：README 展馆说明及默认显示原写旧赛事也在首页，与本轮 `HackathonSection`、`page.tsx` 分流不再相符，更新为本年索引与往届归档；原随机抽选包含旧黑客松，`dossier.ts` 现排除并更新 README；产品 GitHub 入口原文未说明仅在仍有公开地址时显示，本轮同步明确。

本地验证：26 项单测、lint、类型检查、Pages 路径生产构建通过；静态检查确认首页 9 个 2026 届次、归档 8 个 2024 届次、20 个历史作品路由、站点地图和 20 个被撤入口。51 项 Playwright 已列出，其中 31 项须真实浏览器，当前未运行；未发布。
