# 012 · wallabag：把稍后读的链接变成可筛选的文章

[wallabag/wallabag](https://github.com/wallabag/wallabag) · 13,090 stars · 2026-12-12 UTC

**收集长文时，读者通常希望重新找到正文和批注。** wallabag 围绕文章组织资料，录入时减少重复，提取后按规则分流，阅读时再决定哪些材料值得长期保留。

## 一篇文章怎样进入阅读队列

1. **先查已有记录。** 网页表单提交时，控制器按 URL 和当前用户 ID 查询。命中后提示已保存，并跳到原条目。这个检查无法直接判断两个不同站点的 URL 是否在讲同一件作品。
2. **抽取正文后再打标签。** 内容处理器获取或接收页面内容，把标题、正文等写入条目，再调用用户的标签规则。每条匹配规则都可追加标签，一篇文章能同时归入多个主题。
3. **按工作进度找回。** 未读、归档、星标、无标签和有批注的文章各有浏览入口。需要整理遗漏时可以先看无标签条目，准备写策展说明时则可以从有批注的材料开始。

## 对 SparkHub 的启示

处理作者访谈和项目复盘时，先把文章纳入阅读队列，再把有用的段落关联到作品。采访、产品主页和比赛提交页是三份材料，可以共同支持一份主档。正文提取可能丢失嵌入式演示，涉及交互的判断要另查原页面。

## 一手依据

[录入判重与阅读入口](https://github.com/wallabag/wallabag/blob/fa36fe0d158315f28c9d70712d8340f47707f45c/src/Controller/EntryController.php) · [正文处理](https://github.com/wallabag/wallabag/blob/fa36fe0d158315f28c9d70712d8340f47707f45c/src/Helper/ContentProxy.php) · [逐条匹配标签规则](https://github.com/wallabag/wallabag/blob/fa36fe0d158315f28c9d70712d8340f47707f45c/src/Helper/RuleBasedTagger.php)
