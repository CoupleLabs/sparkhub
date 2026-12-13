export const productTopics = [
  {
    id: "brainstorming", title: "脑暴与协作白板", en: "COLLABORATIVE IDEATION",
    intro: "从行内评论、卡片连线、手绘草图到便签投票和素材归组，比较五种协作界面如何把团队想法推进到下一步。",
    question: "一个想法，怎样变成团队能一起修改的东西？",
    prototype: "让两个人各写三条想法，再交换、分组、选一个继续做。观察他们在哪一步需要评论、连线或画框，把这一步设计为最容易发现的操作。",
    aliases: ["spike", "spike notes", "spike up", "spikeup", "脑暴", "脑暴网站", "头脑风暴", "头脑风暴网站", "协作白板", "brainstorm", "brainstorming"],
  },
  {
    id: "journals-and-notes", title: "日记与笔记", en: "JOURNALS & NOTES",
    intro: "从日历、笔记本、本地文件到往年回顾和心情记录，比较五种写入与找回方式。选择哪一种，取决于用户第二次打开时还记得什么。",
    prototype: "先做一条能跑通的路径：写一段话，关闭，再找回它。让测试者分别按日期、主题和关键词找同一段记录。哪一种最符合他们的记忆，就把它放在主导航。",
    question: "记录之后，用户靠什么找回它？",
    aliases: ["日记本", "记事本", "笔记本", "日记", "笔记", "手帐", "手账", "随手记", "journal", "diary", "notebook", "note taking"],
  },
  {
    id: "image-workflows", title: "图像与文档处理", en: "IMAGE WORKFLOWS",
    intro: "自动处理之后，还要改得动、交得出去。扫描校字和抠图有人工复核，图像变体要能比较，压缩和选片还得留下可验证的交付结果。",
    prototype: "先用非私密素材走完一遍：修正一次识别或编辑错误，按 20,000 字节的上限导出，然后改一次选片决定，检查原评分和前一次交付是否保留。",
    question: "自动处理之后，用户怎样复核、修改和交付？",
    aliases: ["图像处理", "图片处理", "批量修图", "影像工作流"],
  },
  {
    id: "design-to-product", title: "设计与原型构建", en: "DESIGN TO PRODUCT",
    intro: "从画布上的草图，到可交互的原型和真实访客实验，先看你要验证的是外观、操作流程，还是上线后的效果。",
    prototype: "选一个真实任务，用一页视觉稿明确内容，再接通一次点击和失败后的返回。确实需要验证访客行为时，再为这个步骤设置实验指标。",
    question: "这次构建需要交付什么？",
    aliases: ["设计工具", "原型构建", "构建原型", "产品原型", "做原型", "建站", "搭建网站", "原型设计"],
  },
  {
    id: "asset-libraries",
    title: "灵感素材与收藏库",
    en: "REFERENCE LIBRARIES",
    intro: "同一张参考图，可以在保存时归档，也可以摆到画板上并排看，或通过别人的收藏发现新联系。",
    question: "下次靠什么找回这份参考？",
    prototype: "准备五张相近的参考图和两篇文章。观察用户能否在保存时留下一条找回线索，以及隔天能否在不记得文件名的情况下找回其中一张。",
    aliases: ["灵感素材库", "素材库", "参考图库", "素材管理", "收藏夹", "参考图", "情绪板", "moodboard", "asset library", "bookmark manager"],
  },
  {
    id: "reading-inboxes",
    title: "稍后读与订阅阅读",
    en: "READING INBOXES",
    intro: "主动收藏的文章和持续涌入的订阅需要不同的入口。比较四种产品怎样安排挑选、阅读和归档。",
    question: "先挑一篇，还是接着读？",
    prototype: "导入十条新文章，给用户五分钟选出今天要读的两篇。隔天重开，观察星标、归档和未读是否表达了三种不同意图。",
    aliases: ["稍后读", "稍后阅读", "阅读器", "订阅阅读", "文章收藏", "阅读清单", "rss", "rss阅读器", "read later", "feed reader"],
  },
  {
    id: "task-boards",
    title: "任务与项目看板",
    en: "TASKS & BOARDS",
    intro: "从个人待办拖动到团队周期，比较同一个任务在不同视图中的位置、状态和完成标准。",
    question: "移动卡片改变的是位置、状态，还是计划？",
    prototype: "让用户移动一张卡片，再到另一个视图找到它。观察用户能否解释这次移动具体改变了什么。",
    aliases: ["任务看板", "看板", "待办", "待办清单", "任务管理", "项目管理", "kanban", "todo", "任务列表"],
  },
  {
    id: "forms-and-surveys",
    title: "表单与问卷设计",
    en: "FORMS & SURVEYS",
    intro: "同一份报名问卷，可以像文档一样编写、按段落跳转，也可以在产品内适时出现。",
    question: "作者如何预判填写者真正会走的路径？",
    prototype: "用一个有两种身份的报名场景测试，分别走完两条路径，再返回修改身份，检查旧答案是否应该保留。",
    aliases: ["表单设计", "表单", "问卷", "问卷调查", "调查问卷", "报名表", "表单构建器", "条件表单", "form builder", "survey"],
  },
  {
    id: "photo-libraries",
    title: "相册与照片检索",
    en: "PHOTO LIBRARIES",
    intro: "比较通过人物、画面描述和结构化字段找回照片的三种入口。",
    question: "还记得照片里的什么？",
    prototype: "给一组跨日拍摄的照片，让测试者在不知道文件名的情况下找回一张合照，观察他们首先想起人物、场景还是日期。",
    aliases: ["照片管理", "相册", "照片库", "图片检索", "个人相册", "photo library"],
  },
  {
    id: "podcast-players",
    title: "播客与音频播放",
    en: "PODCAST PLAYERS",
    intro: "把一集加入队列、展开迷你播放器、调整听感，是三个不同的听播客时刻。",
    question: "用户是在选下一集，还是改变正在听的这一集？",
    prototype: "从列表播放一集，再挑另一集排到下一位。返回播放器检查当前播放与下一集能否一眼区分。",
    aliases: ["播客", "播客播放器", "音频播放器", "播放队列", "播客app", "podcast", "podcast player"],
  },
  {
    id: "design-handoff",
    title: "设计交付与版本对照",
    en: "DESIGN HANDOFF",
    intro: "从测距、交付状态到发版后的视觉差异，对照设计师与开发者共享同一份稿件时关注的三个问题。",
    question: "开发者怎样识别可以做、怎么做以及改了什么？",
    prototype: "选择一处间距修改，让设计者发起交付，开发者只凭页面找到改动并说出如何验证。",
    aliases: ["设计交付", "设计标注", "开发交付", "设计走查", "handoff", "design handoff"],
  },
  {
    id: "scheduling",
    title: "预约与多人排期",
    en: "APPOINTMENTS & POLLS",
    intro: "有人开放自己的空闲时间，有人需要三个人先投票。比较预约页、规则页和集体确认页。",
    question: "何时算是约好了？",
    prototype: "让三个人用不同时区选同一场会议，再把其中一人的空闲时间改掉，检查系统怎样表达冲突与最终确认。",
    aliases: ["预约排期", "排期", "预约", "预约系统", "预约页", "时间投票", "会议预约", "scheduling", "booking"],
  },
  {
    id: "habit-tracking",
    title: "习惯与每日打卡",
    en: "HABIT TRACKING",
    intro: "同样记录一次完成，可以看最近趋势、连续天数或角色反馈，三种页面引导的行为各不相同。",
    question: "一次漏记之后，页面怎样解释进展？",
    prototype: "给三种原型相同的两周记录，故意漏掉一天。让用户说出今天要做什么、过去做了多少以及接下来如何继续。",
    aliases: ["习惯打卡", "打卡", "习惯追踪", "习惯养成", "习惯记录", "habit tracker"],
  },
  {
    id: "expense-budgets",
    title: "记账与支出预算",
    en: "EXPENSES & BUDGETS",
    intro: "对照记录交易、拆分分类与预留用途三种工作流，关注同一笔支出如何从明细传到概览。",
    question: "记录一笔消费之后，哪些数字应该改变？",
    prototype: "模拟一次付款包含两个分类，再修改其中一项。检查总金额、分类汇总及预算余额是否一致。",
    aliases: ["记账", "记账本", "预算", "个人记账", "账单录入", "支出管理", "expense tracker", "budget app"],
  },
] as const;

export type ProductTopicId = typeof productTopics[number]["id"];
export const topicPath = (id: ProductTopicId) => `/topics/${id}`;

export function normalizeBuildQuery(value: string) {
  const text = value.trim().toLowerCase().replace(/\s+/g, " ");
  const intent = text.replace(/^(?:我(?:想要|想|要|准备)|想要|想)(?:构建|搭建|开发|设计|做|找)(?:一[个款种]|个)?/, "")
    .replace(/^(?:构建|搭建|开发|设计|做|找)一[个款种]/, "")
    .replace(/(?:的软件|的产品|应用程序|应用|软件|\s*app)?(?:怎么做|怎么设计)?[？?]?$/i, "");
  return intent.trim() || text;
}

export function findProductTopic(value: string) {
  const query = normalizeBuildQuery(value)
    .replace(/\s*(?:(?:和|的)?\s*相关\s*(?:帖子|文章|网站)|帖子)$/, "")
    .replace(/^(?:这种|类似的?)|(?:类的?|类型的|相关的)(?:网站|工具|平台|产品)$/, "")
    .trim();
  const short = query.replace(/(?:的)?(?:工具|页面|网站|平台)$/, "").trim();
  return productTopics.find(topic => topic.title === query || topic.aliases.some(alias => alias === query || alias === short));
}
