# 信源巡查与候选审核

在仓库根目录执行。状态保存在 Git 忽略的 `.sparkhub/inbox.json`，不加入公开内容目录。命令按需运行，开发、构建和部署都不会发起巡查。使用 `--silent` 时输出可直接保存为 JSON。

## 发现与去重

```sh
npm run --silent inbox -- plan daily
npm run --silent inbox -- scan github-projects
npm run --silent inbox -- scan show-hn
npm run --silent inbox -- import siteinspire .sparkhub/gallery.json
npm run --silent inbox -- list pending
npm run --silent inbox -- runs
npm run --silent inbox -- stats
```

- `plan` 读取 [巡查清单](../src/lib/sources.ts)，可筛选 daily、weekly、monthly。以上一次巡查为准，分别间隔 1、7、30 天。读取失败会立即保留在待查列表中。手动执行 scan 可提前复查。
- [GitHub 搜索](https://docs.github.com/en/rest/search/search#search-repositories)只读最近更新的 10 个带 design-tools 主题、至少 100 星的非归档原仓库。[Show HN 接口](https://github.com/HackerNews/API#ask-show-and-job-stories)只读列表前 10 个 ID 和对应帖子。两个入口只生成线索，未抓取作者站点。接口限流、超时或返回不完整时整批记为失败。
- 其他信源按[许可和收录规范](hackathon-project-index.md)人工整理或使用授权导出。Siteinspire 手工文件为数组，每条需要稳定的 `entryId`、`name`、`url` 和 `observation`，可附加 `aliases`、`edition` 和 `discussion`。例如以下为格式示例。

```json
[{"entryId":"sample-1","name":"阅读工具","url":"https://example.org/reader","observation":"核对字体设置如何预览","aliases":["Reader"]}]
```

同一信源内按条目标识防重。跨来源按网址、作品名和别名提示，列出届次供人工比较。不同获奖者可以共用结果页。列表里的 `matches` 包含候选和作品，只有正式馆藏 ID 或已审核的作品 ID 可以用来补充来源。

## 审核并形成可提交的内容

把决定写在本地 JSON 文件，使用 `list` 返回的 `key`。

```sh
npm run --silent inbox -- review siteinspire:sample-1 .sparkhub/decision.json
npm run --silent inbox -- export siteinspire:sample-1 320 > .sparkhub/reader.ts
```

- 缺证时填写 `{"status":"needs-evidence","seconds":30,"reason":"等待作者说明"}`。淘汰改用 `rejected`，保留原因。只有待审、待核实的记录可再次决定。
- 新作品按下面的格式填写。核实原站和作者后再写观察。每次填写本次审核耗时，单位为秒。补充已有作品的来源时，使用已有 `workId` 并省略 `article`，不会生成第二份稿件。多渠道发现同一作品时，先审核主稿，再将其他渠道关联到相同 ID。

```json
{
  "status":"approved", "seconds":120, "workId":"reader-example",
  "evidenceUrl":"https://example.org/reader", "observation":"写出可复核的设计手法和试验方法。",
  "article":{"issueNo":"填写独立编号","title":"阅读工具","categoryLabel":"阅读界面","creatorOrHost":"作者","summary":"原创摘要","tags":["阅读"],"sourceName":"作者说明"}
}
```

导出仅支持已通过审核的新网站类漫游。选择未占用的批次顺序，检查导出成功且文件非空，再按[收录流程](curation-registration.md)放入正式目录。命令不会直接写入站点或发布。审核理由、私有观察草稿和耗时不会导出，获批的 `observation` 会成为公开策展手记。

统计中的新增作品指审核通过的新稿，尚未代表已经发布。按首份获批来源的 `diet` 统计三类数量，工具与规范不参与配比，补充来源不重复计数。巡查记录与决策应随本地工作资料一起备份。
