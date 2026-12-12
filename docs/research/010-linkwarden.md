# 010 · Linkwarden：收藏地址，也保存当时看到的页面

[linkwarden/linkwarden](https://github.com/linkwarden/linkwarden) · 20,669 stars · 2026-12-12 UTC

**它解决的是链接还在、证据却可能已经消失的问题。** URL 用于回到原站；截图、PDF 或单文件 HTML 则用于在页面变化后回看。两者承担不同职责。

## 一次收藏经过什么

1. **发现与录入。** 用户可通过浏览器扩展保存页面，也可以共同向一个集合收集链接。集合、子集合和多个标签提供不同入口；成员权限决定谁能参与维护。
2. **按配置留存。** 产品支持截图、PDF 和单文件 HTML。截图/PDF 处理逻辑会先滚动页面并确认链接记录仍存在，再分别检查保存开关、已有归档和大小限制，成功后把文件路径写回该链接。收藏成功不意味着所有格式都已生成。
3. **回访与解释。** 读者可在阅读视图高亮或批注，也可用全文搜索和过滤重新找到条目。与只存网址相比，编辑可以讨论同一份当时可见的材料，而不是各自打开一个已改版的页面。

## 对 SparkHub 的启示

适合优先留存的是易变的证据：例如赛事结果页列出的奖项，或者某版产品的界面。建议保留「原站链接＋核验日期＋具体观察」，确有必要且有权使用时再存截图。静态截图可以证明某个可见状态，不能证明一段动效的完整行为；此时作者演示比多存一份 PDF 有用。内部核验副本也不等于取得公开转载许可。

## 一手依据

[产品说明：协作收集、归档格式与检索](https://github.com/linkwarden/linkwarden/blob/a244b74bc31e9fdba3ec5c9c760d7fb05d732292/README.md) · [截图与 PDF 的生成、跳过及写回条件](https://github.com/linkwarden/linkwarden/blob/a244b74bc31e9fdba3ec5c9c760d7fb05d732292/apps/worker/lib/preservationScheme/handleScreenshotAndPdf.ts)
