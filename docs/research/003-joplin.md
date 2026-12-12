# 003 · Joplin：剪藏前先决定需要保留哪部分

[laurent22/joplin](https://github.com/laurent22/joplin) · 57,565 stars · 2026-12-12 UTC

**读文章、研究布局和收集线索，需要保留的材料不同。** Joplin 的 Web Clipper 让用户在浏览器里先决定保存范围，再把材料送入笔记本。

## 从页面到笔记

1. **选择粒度。** 只想回访时保存 URL，引用一句话时剪选区，阅读长文时选简化正文。完整页面可按 Markdown 或 HTML 处理，研究视觉布局还可以截屏。
2. **保存上下文。** 扩展通过桌面端启动的剪藏服务保存内容。普通剪藏可在确认前改标题、选笔记本、加标签，成功后取得新笔记 ID。桌面服务是否可用直接影响这条采集路径。
3. **按线索检索。** 可按笔记本、标签、来源网址或附件类型缩小范围。例如 `tag:motion resource:image/jpeg` 可找带有 motion 标签和 JPEG 附件的笔记。

## 对 SparkHub 的启示

同一个作品可以有多种材料。作者访谈只摘录解释设计决策的段落，布局研究附一张标明页面位置的截图，交互过程保留原演示链接。将材料类型和来源分开记录，复核时就能判断这份材料能支持哪一句描述。

## 一手依据

[桌面剪藏服务](https://github.com/laurent22/joplin/blob/90c26416da4949c7d7fd4ada9c6018dc3ac9b117/readme/apps/clipper.md) · [剪藏模式和保存参数](https://github.com/laurent22/joplin/blob/90c26416da4949c7d7fd4ada9c6018dc3ac9b117/packages/app-clipper/popup/src/App.js) · [检索语法](https://github.com/laurent22/joplin/blob/90c26416da4949c7d7fd4ada9c6018dc3ac9b117/readme/apps/search.md)
