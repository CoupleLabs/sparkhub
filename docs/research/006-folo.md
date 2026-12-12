# 006 · Folo：在订阅时间线里筛出值得回访的内容

[RSSNext/Folo](https://github.com/RSSNext/Folo) · 39,479 stars · 2026-12-12 UTC

**订阅表示愿意持续看某个来源，收藏表示想再看某条内容。** Folo 让不同媒体进入同一阅读流程，同时保留适合各自内容的浏览方式。

## 从关注到收藏

1. **聚合更新。** 博客、新闻、邮件通讯、播客、视频频道和社交动态都可以进入阅读时间线。订阅、已读状态和星标可以跨端同步。
2. **按媒介浏览。** 移动端依据视图类型选择文章、图片、视频或社交动态列表。编辑筛选视觉案例时可以先看图片，寻找作者解说时再看文章，不必只靠标题判断。
3. **单独记录收藏。** 命令行客户端按条目 ID 添加或移除收藏。查询收藏时，翻页优先用收藏时间，缺少收藏信息才回退到发布时间。因此一篇上周发表、今天才被收藏的文章，仍能按本次整理时间找回。

## 对 SparkHub 的启示

为编辑提供两个不同的问题入口。“本周有哪些新发布”看来源时间，“我上次挑了哪些候选”看收藏时间。把同一作品的演示视频和作者长文关联起来，让编辑从画面发现案例，再从原文核实作者及设计背景。

## 一手依据

[订阅类型与同步](https://github.com/RSSNext/Folo/blob/f083efa97fad0e4f3843e610011e36dc3f0c3f91/README.md) · [移动端列表选择](https://github.com/RSSNext/Folo/blob/f083efa97fad0e4f3843e610011e36dc3f0c3f91/apps/mobile/src/modules/entry-list/EntryListSelector.tsx) · [收藏操作和翻页时间](https://github.com/RSSNext/Folo/blob/f083efa97fad0e4f3843e610011e36dc3f0c3f91/apps/cli/src/commands/collection.ts)
