export const productTopics = [
  {
    id: "journals-and-notes", title: "日记与笔记", en: "JOURNALS & NOTES",
    intro: "写下同一段文字，三种产品把它放进了不同的地方：某一天、某个笔记本，或者磁盘上的一份文件。第一步的选择，也决定了以后怎么找回来。",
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
  const query = normalizeBuildQuery(value);
  return productTopics.find(topic => topic.title === query || topic.aliases.some(alias => alias === query));
}
