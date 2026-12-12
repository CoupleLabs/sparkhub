# 011 · FreshRSS：订阅的是来源，筛选的是文章

[FreshRSS/FreshRSS](https://github.com/FreshRSS/FreshRSS) · 16,768 stars · 2026-12-12 UTC

**编辑做的第一个选择不是“收哪条”，而是“持续看谁”。** 一旦把来源纳入订阅，其后续文章就进入阅读流程，不必每次回访首页。信源入选不代表每篇文章都值得推荐。

## 从来源到候选文章

1. **接入来源。** 除 RSS/Atom 外，内置抓取功能可以用 HTML + XPath 或 JSON 路径，从结构稳定的网页或数据中提取条目。编辑要先指定哪些元素代表一条作品、标题和链接。
2. **采集节奏。** 配置自动更新时，由定时任务触发刷新脚本；相同任务可以服务多个订阅源。应区分“触发了一轮更新”与“某个来源发布了新内容”，前者不能当作作品日期。
3. **第一层分流看来源。** 可按分类或单个 feed 浏览；主信息流只显示被标记为在其中展示的订阅。这样可以保留低优先级来源，又不让它占满主要阅读视图。
4. **第二层分流看文章。** 已读与收藏是独立状态；可结合来源、标题、正文或发现日期筛选。例如，在赛事来源中寻找标题含 `winners` 的未读文章，核对主办方公告后再收藏。关键词是发现手段，不是获奖证明。

## 对 SparkHub 的启示

适合放在「信源图谱 → 编辑候选池」之间，而不是取代馆藏。先用少数有稳定订阅的来源试行，记录各源送来了多少候选、其中多少能产出有一手依据的独立作品。没有原生订阅的展廊可以先检查页面能否稳定提取作品链接。页面结构变化可能导致漏采，适合定期用原页抽查。标题过滤也可能漏掉使用其他语言的公告。

## 一手依据

[无原生订阅时的网页提取](https://github.com/FreshRSS/FreshRSS/blob/ed3e2109a1644cab3be0268470fca6a7738ccce8/docs/en/users/11_website_scraping.md) · [网页提取实现](https://github.com/FreshRSS/FreshRSS/blob/ed3e2109a1644cab3be0268470fca6a7738ccce8/app/Models/Feed.php) · [定时刷新机制](https://github.com/FreshRSS/FreshRSS/blob/ed3e2109a1644cab3be0268470fca6a7738ccce8/docs/en/admins/08_FeedUpdates.md) · [来源、文章状态与检索条件](https://github.com/FreshRSS/FreshRSS/blob/ed3e2109a1644cab3be0268470fca6a7738ccce8/docs/en/users/10_filter.md)
