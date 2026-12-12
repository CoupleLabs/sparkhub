# 007 · Karakeep：先收进书签库，再决定如何使用

[karakeep-app/karakeep](https://github.com/karakeep-app/karakeep) · 31,195 stars · 2026-12-12 UTC

**同一份书签库里，手动收藏和自动导入有不同的含义。** 手动保存表达人的兴趣，订阅导入只说明来源出现了新条目。两者可以共用搜索，编辑再从中挑选值得推荐的内容。

## 从输入到找回

- **单件输入。** 在网页或扩展保存 URL，可按配置抓取元数据、预览或快照；随手写下的文字，以及上传的图片、PDF，也能作为独立书签。用户可追加笔记或高亮，保留当时为什么保存它的上下文。
- **批量输入。** 后台按小时调度已启用的 RSS/Atom 源，分散到不同分钟执行。导入时可选择将来源分类附加为标签。
- **判重范围。** 导入任务先按订阅源 ID 和解析后的条目 GUID 查导入记录，只把具备链接和 GUID、且未匹配旧记录的条目送去创建链接书签。同一篇报道在两个源里出现时，这一步无法识别它们指向同一作品。
- **整理与回访。** 标签适合宽松发现，可组合过滤或建立智能列表；手工列表适合范围明确的精选。归档只是从首页移走，笔记、附件和标签仍可检索。
- **再次输出。** 列表可以作为 RSS 发布。值得注意的是，输出使用**书签创建日**作为 feed 发布日，纯文本笔记不会输出；下游不能把这个日期当作原作发布日期。

## 对 SparkHub 的启示

若用赛事博客订阅发现新作品，先保存来源条目、发现时间和原始分类；编辑找到作者页后再填写作品身份、展区和策展理由。把来源标签保留为线索而非直接变成馆藏标签，能避免不同订阅源的分类习惯污染公开检索。

## 一手依据

[RSS 输入、判重与输出语义](https://github.com/karakeep-app/karakeep/blob/7e5d87b0fb374492f11983385f5d2826f45cbf48/docs/docs/05-integrations/06-rss-feeds.md) · [订阅调度与导入判重实现](https://github.com/karakeep-app/karakeep/blob/7e5d87b0fb374492f11983385f5d2826f45cbf48/apps/workers/workers/feedWorker.ts) · [书签类型、归档及附件](https://github.com/karakeep-app/karakeep/blob/7e5d87b0fb374492f11983385f5d2826f45cbf48/docs/help/bookmarking.md) · [标签与列表](https://github.com/karakeep-app/karakeep/blob/7e5d87b0fb374492f11983385f5d2826f45cbf48/docs/help/tags.md)
