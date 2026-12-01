export const productTopics = [
  {
    id: "brainstorming", title: "脑暴与协作白板", en: "COLLABORATIVE IDEATION",
    intro: "同一场脑暴可以留下一页决议、一张卡片地图，或一幅流程草图。从 Spike Notes、Kinopio 和 Excalidraw 看三种不同的协作界面。",
    question: "一个想法，怎样变成团队能一起修改的东西？",
    prototype: "让两个人各写三条想法，再交换、分组、选一个继续做。观察他们在哪一步需要评论、连线或画框，把这一步设计为最容易发现的操作。",
    aliases: ["spike", "spike notes", "spike up", "spikeup", "脑暴", "脑暴网站", "头脑风暴", "头脑风暴网站", "协作白板", "brainstorm", "brainstorming"],
  },
  {
    id: "journals-and-notes", title: "日记与笔记", en: "JOURNALS & NOTES",
    intro: "写下同一段文字，三种产品把它放进了不同的地方：某一天、某个笔记本，或者磁盘上的一份文件。第一步的选择，也决定了以后怎么找回来。",
    prototype: "先做一条能跑通的路径：写一段话，关闭，再找回它。让测试者分别按日期、主题和关键词找同一段记录。哪一种最符合他们的记忆，就把它放在主导航。",
    question: "记录之后，用户靠什么找回它？",
    aliases: ["日记本", "记事本", "笔记本", "日记", "笔记", "手帐", "手账", "随手记", "journal", "diary", "notebook", "note taking"],
  },
  {
    id: "image-workflows", title: "图像与文档处理", en: "IMAGE WORKFLOWS",
    intro: "从扫描件校字、修正抠图边缘到批量生成图像变体，决定工具是否好用的往往是人能在哪一步接手。",
    prototype: "挑三张容易出错的真实素材，让用户在处理后定位一处错误、修改并撤销。先验证修正单张图片是否顺手，再把同一操作扩到整批。",
    question: "自动处理之后，用户怎样复核和修改？",
    aliases: ["图像处理", "图片处理", "批量修图", "影像工作流"],
  },
  {
    id: "design-to-product", title: "设计与原型构建", en: "DESIGN TO PRODUCT",
    intro: "从画布上的草图，到可交互的原型和真实访客实验，先看你要验证的是外观、操作流程，还是上线后的效果。",
    prototype: "选一个真实任务，用一页视觉稿明确内容，再接通一次点击和失败后的返回。确实需要验证访客行为时，再为这个步骤设置实验指标。",
    question: "这次构建需要交付什么？",
    aliases: ["设计工具", "原型构建", "构建原型", "产品原型", "做原型", "建站", "搭建网站", "原型设计"],
  },
] as const;

export type ProductTopicId = typeof productTopics[number]["id"];
export const topicPath = (id: ProductTopicId) => `/topics/${id}`;

export function normalizeBuildQuery(value: string) {
  const text = value.trim().toLowerCase();
  const intent = text.replace(/^(?:我(?:想要|想|要|准备)|想要|想)(?:构建|搭建|开发|设计|做|找)(?:一[个款种]|个)?/, "")
    .replace(/^(?:构建|搭建|开发|设计|做|找)一[个款种]/, "")
    .replace(/(?:的软件|的产品|应用程序|应用|软件)?(?:怎么做|怎么设计)?[？?]?$/, "");
  return intent.trim() || text;
}

export function findProductTopic(value: string) {
  const query = normalizeBuildQuery(value)
    .replace(/\s*(?:(?:和|的)?\s*相关\s*(?:帖子|文章|网站)|帖子)$/, "")
    .replace(/^(?:这种|类似的?)|(?:类的?|类型的|相关的)(?:网站|工具|平台|产品)$/, "")
    .trim();
  return productTopics.find(topic => topic.title === query || topic.aliases.some(alias => alias === query));
}
