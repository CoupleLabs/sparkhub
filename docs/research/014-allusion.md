# 014 · Allusion：以一张图而非一个网址为收集单位

[allusion-app/Allusion](https://github.com/allusion-app/Allusion) · 914 stars · 2026-12-12 UTC

**艺术家往往记得“那张高对比度的界面”，却想不起页面标题。** Allusion 围绕本地参考图建立资料库，文件的位置负责发现，标签负责找回。

## 图像如何进入并留在库中

1. **选定目录。** 用户将已有文件夹关联为一个 `Location`，可排除部分子目录。首次扫描会过滤隐藏项和不支持的文件类型。之后，监听器处理文件新增（`add`）和移除（`unlink`），并利用文件标识辅助识别改名或移动。这个版本的 `change` 回调已被注释，不能据此认为覆盖原图也会触发重新索引。
2. **保留整理投入。** 从文件夹移走单张图并不会自动从 Allusion 清掉条目，以免丢失已分配标签；显式移除整个 `Location` 却会删除该位置的标签信息，而不是删除磁盘原图。这是两种不同的删除语义。
3. **按视觉特征找回。** 用户可建层级标签，对多张图批量标注；搜索多个标签默认取交集，也可改成并集。比如将“暗色界面”和“网格排版”分别标注，后来就能找到同时具备两种特征的图，而不需要事先为这种组合新建文件夹。

## 对 SparkHub 的启示

同一作品的首页和过渡画面可能体现不同手法。适合按「图像 → 视觉特征 → 所属作品及原始出处」组织，让人从一个构图细节反向找到项目。仅导入本地图片并不能证明作者、授权或作品状态；缺少来源的图可以作为私人参考，不应因此自动成为公开馆藏。

## 一手依据

[项目定位](https://github.com/allusion-app/Allusion/blob/631cfb5fb9c3bb62677e5fd37be28dbfaf4b8e2f/README.md) · [内置帮助：目录、删除、标注与组合搜索](https://github.com/allusion-app/Allusion/blob/631cfb5fb9c3bb62677e5fd37be28dbfaf4b8e2f/src/frontend/containers/HelpCenter.tsx) · [目录监听、过滤与未启用的 change 回调](https://github.com/allusion-app/Allusion/blob/631cfb5fb9c3bb62677e5fd37be28dbfaf4b8e2f/src/frontend/workers/folderWatcher.worker.ts)
