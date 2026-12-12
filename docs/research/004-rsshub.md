# 004 · RSSHub：把新品榜和设计师主页变成订阅源

[DIYgod/RSSHub](https://github.com/DIYgod/RSSHub) · 47,648 stars · 2026-12-12 UTC

**RSSHub 负责把某个入口的更新整理成可订阅的条目。** 以 SparkHub 常用的新品榜为例，订阅哪个榜单决定了能发现什么，后续仍需要阅读器或书签库挑选和保存。

## 两个入口怎样产出条目

1. **限定来源。** `/producthunt/today` 面向 Product Hunt 的 Today 精选列表。配置访问令牌时走 API 路径，否则从首页提取当日列表。一般动态另有 `/producthunt/feed`，两者的收录范围不同。
2. **区分发布和产品。** 在首页解析路径里，条目 GUID 取自发布帖 ID，链接指向产品页，时间来自帖子的创建时间。详情补取失败时仍可返回列表已有的基础信息。整份榜单获取失败则会报错，不能按“今天没有新品”处理。
3. **换一个观察对象。** `/dribbble/user/:name` 跟踪指定用户或团队。解析器从作品列表提取作品 ID 和详情链接，再从详情补充作者、媒体和日期。这里持续关注的是创作者，覆盖面与全站榜单不同。

## 对 SparkHub 的启示

将「某次上榜」和「某件产品」分开记录。一个产品多次发布可以留下多条来源记录，核实官网后再关联到同一作品。巡查时还应区别“读取失败”和“成功读取但没有新条目”，避免在来源失效时误以为近期没有更新。

## 一手依据

[Product Hunt 当日榜处理](https://github.com/DIYgod/RSSHub/blob/ce13c833d1da1c86388536e322309579b5f3b9d6/lib/routes/producthunt/today.tsx) · [Dribbble 作者入口](https://github.com/DIYgod/RSSHub/blob/ce13c833d1da1c86388536e322309579b5f3b9d6/lib/routes/dribbble/user.ts) · [作品标识和详情提取](https://github.com/DIYgod/RSSHub/blob/ce13c833d1da1c86388536e322309579b5f3b9d6/lib/routes/dribbble/utils.tsx)
