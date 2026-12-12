# 008 · ArchiveBox：给每个网址留一组可核对的快照

[ArchiveBox/ArchiveBox](https://github.com/ArchiveBox/ArchiveBox) · 29,197 stars · 2026-12-12 UTC

**同一张赛事结果页，截图能保留排版，正文便于搜索，源文件能提供更多上下文。** ArchiveBox 允许针对同一个网址保存多种结果，回访时可以按需要选择材料。

## 从一批网址到可查档案

1. **确定抓取范围。** 可以单独提交网址，也能从浏览器书签、历史记录或 RSS 等来源批量导入。对会更新的列表可安排周期导入。定时计划到期后生成排队中的任务，仍需等待实际处理。
2. **分格式留存。** 工具可为页面生成 HTML、PNG、PDF、纯文本等输出。配置和执行结果会影响最终有哪些文件。只有网址入队时，还不能判断存档是否可用。
3. **检索和验收。** 可按域名、标签、成功运行的插件或文件类型筛选。例如 `tags:awards filetype:pdf` 可定位带 awards 标签且已有 PDF 输出的快照。文件存在后仍要打开确认奖项和作品名称确实可见。

## 对 SparkHub 的启示

仅对易改版、又影响事实判断的页面优先留档。奖项记录可关联官方结果页、核验时间、保存文件和页内位置。对于分批加载的名单，若快照只有第一屏，应把该项留给人工复核，避免把“没抓到”解释成“未获奖”。

## 一手依据

[来源与输出格式](https://github.com/ArchiveBox/ArchiveBox/blob/286f194e7bb8423ba1a2cac3f162283993fbdc43/README.md) · [定时导入和任务排队](https://github.com/ArchiveBox/ArchiveBox/blob/286f194e7bb8423ba1a2cac3f162283993fbdc43/docs/Scheduled-Archiving.md) · [快照检索条件](https://github.com/ArchiveBox/ArchiveBox/blob/286f194e7bb8423ba1a2cac3f162283993fbdc43/docs/Setting-up-Search.md)
