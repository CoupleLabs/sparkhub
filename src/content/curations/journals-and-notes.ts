import { defineSourceProduct } from "../../lib/source-product-record";

export const order = 70;
export const curations = [
  defineSourceProduct({
    id: "rednotebook", issueNo: "CURATION · 33", name: "RedNotebook",
    sourceId: "github-projects", topicId: "journals-and-notes", accent: "accent",
    categoryLabel: "日记 · 日历视图", tagline: "把日期当作记录的入口",
    creatorOrHost: "Jendrik Seipp 与 RedNotebook 贡献者",
    summary: "先选一天，再写下当天的条目。可以套用自己的模板、插入图片、加入标签，之后用日历跳回那天，或跨天搜索关键词。记录保存在本机。",
    curatorNote: "做日记本时可以借用它最小的决策：打开就是今天。让回顾时的日历与写入时的日期共用同一套导航，用户就不用维护第二份目录。",
    strength: "日期天然给记录排序，模板适合每天重复写晨间回顾或工作日志。",
    tradeoff: "如果主要按项目组织长期资料，一段内容横跨多天时要额外维护标签或跨日链接。",
    tags: ["日记", "日历", "模板", "本地存储", "全文搜索"],
    href: "https://rednotebook.app/", sourceName: "RedNotebook 官网", actionLabel: "访问产品官网",
    screenshot: { file: "rednotebook", alt: "RedNotebook 的日期选择、日记编辑区和标签面板", credit: "RedNotebook 项目", url: "https://rednotebook.app/", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/" },
  }),
  defineSourceProduct({
    id: "joplin", issueNo: "CURATION · 32", name: "Joplin",
    sourceId: "github-projects", topicId: "journals-and-notes", accent: "purple",
    categoryLabel: "笔记 · 跨端资料库", tagline: "用笔记本整理跨设备的记录与附件",
    creatorOrHost: "Laurent Cozic 与 Joplin 贡献者",
    summary: "在笔记本里新建 Markdown 笔记，附上图片或待办，再用标签和全文检索找回。桌面和手机都可离线编辑，也可选择同步服务并启用端到端加密。",
    curatorNote: "日记和会议记录共享编辑器时，真正要区分的是回访方式。给连续写作留一个固定笔记本，再用标签把同一主题的记录串起来。",
    strength: "笔记本、附件和全文搜索适合长期积累资料，也能在手机上接着写。",
    tradeoff: "用它做极简日记，用户要先决定放进哪个笔记本；跨设备使用还要配置同步。",
    tags: ["笔记", "Markdown", "离线", "全文搜索", "跨端同步"],
    href: "https://joplinapp.org/", sourceName: "Joplin 官网", actionLabel: "访问产品官网",
    screenshot: { file: "joplin", alt: "Joplin 官方展示的笔记本列表和图文笔记界面", credit: "Joplin 项目", url: "https://joplinapp.org/help/", licenseUrl: "https://github.com/laurent22/joplin/blob/dev/LICENSE" },
  }),
  defineSourceProduct({
    id: "qownnotes", issueNo: "CURATION · 31", name: "QOwnNotes",
    sourceId: "github-projects", topicId: "journals-and-notes", accent: "green",
    categoryLabel: "笔记 · 本地文件", tagline: "把记事本直接建在 Markdown 文件夹上",
    creatorOrHost: "Patrizio Bekerle 与 QOwnNotes 贡献者",
    summary: "以电脑上的纯文本 Markdown 文件作为笔记，打开文件夹即可编辑和管理。可调整工作区、扩展脚本，并通过 Nextcloud 等服务在设备之间同步文件。",
    curatorNote: "给重视可迁移性的用户做记事本，先定义文件如何存、改名和迁移。换编辑器后还能接着写，本身就是值得设计的体验。",
    strength: "笔记直接对应文件，适合已有 Markdown 资料库或需要外部编辑器的用户。",
    tradeoff: "文件夹、面板和同步设置给了更多控制，也提高了第一次开始写的门槛。",
    tags: ["笔记", "Markdown", "本地文件", "文件夹", "跨端同步"],
    href: "https://www.qownnotes.org/", sourceName: "QOwnNotes 官网", actionLabel: "访问产品官网",
    screenshot: { file: "qownnotes", alt: "QOwnNotes 桌面版的笔记列表、编辑区与预览面板", credit: "QOwnNotes 项目", url: "https://github.com/pbek/QOwnNotes#screenshot", licenseUrl: "https://github.com/pbek/QOwnNotes/blob/develop/LICENSE" },
  }),
];
