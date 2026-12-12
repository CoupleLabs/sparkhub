# 013 · linkding：按网址预填标签，再用组合查询回访

[sissbruecker/linkding](https://github.com/sissbruecker/linkding) · 11,514 stars · 2026-12-12 UTC

**有些信息在打开网页前就能确定。** 例如链接来自哪个站点、属于哪个栏目。linkding 用网址规则为书签预填这类标签，编辑可以把时间留给更需要判断的内容。

## 从提交链接到复查

1. **录入书签。** 可从扩展、书签脚本或批量导入进入。系统可补齐标题、描述和图标，用户还能添加 Markdown 笔记，记录保存理由。
2. **按 URL 匹配。** 新增或修改时，规则可对主机名、路径、查询参数和片段进行匹配。网页表单和扩展能预览将添加的标签。例如给 `devpost.com/software` 配置 `devpost` 和 `project`，其下的作品页会命中，其他栏目不必跟着贴上作品标签。
3. **检索与补证。** 搜索可组合标签、短语及布尔条件。例如 `#devpost #project not #checked` 找出尚未标记核验的候选。通过 SingleFile 接口上传时，已有 URL 会追加快照，找不到书签才新建。

## 对 SparkHub 的启示

自动填入来源和页面类型，由编辑决定“是否获奖”“哪里值得借鉴”。即使网址模式稳定，参赛页也只能说明作品已提交。若要写入奖项，仍需回到主办方名单核对作品及届次。

## 一手依据

[书签录入与元数据](https://github.com/sissbruecker/linkding/blob/33a9c58f57225a81d820ebd47bae653264fcbc59/README.md) · [自动标签匹配边界](https://github.com/sissbruecker/linkding/blob/33a9c58f57225a81d820ebd47bae653264fcbc59/docs/src/content/docs/auto-tagging.md) · [组合查询](https://github.com/sissbruecker/linkding/blob/33a9c58f57225a81d820ebd47bae653264fcbc59/docs/src/content/docs/search.md) · [快照关联规则](https://github.com/sissbruecker/linkding/blob/33a9c58f57225a81d820ebd47bae653264fcbc59/docs/src/content/docs/archiving.md)
