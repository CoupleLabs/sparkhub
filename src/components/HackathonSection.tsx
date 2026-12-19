import { hasTag } from "@/lib/search-query";
import { TagChipButton } from "./CuratorialPrimitives";
import ProductBookmarkButton from "./ProductBookmarkButton";
import ProjectGallery from "./ProjectGallery";
import type { ViewDensityMode } from "@/lib/filters";
import Link from "next/link";
import { editionCatalogPath, type SearchableProject, type ProjectEditionSummary } from "@/lib/project-index";

export default function HackathonSection({
  projects, directory, editions, recent,
  year,
  searchQuery, selectedTags, onSelectTag, projectQuery,
  favoritesOnly, viewMode,
}: {
  projects: SearchableProject[];
  directory: { projects?: SearchableProject[]; failed: boolean; retry: () => void };
  recent: boolean;
  editions: ProjectEditionSummary[];
  year: number;
  searchQuery: string;
  projectQuery: string;
  selectedTags: readonly string[];
  onSelectTag: (tag: string) => void;
  favoritesOnly: boolean;
  viewMode: ViewDensityMode;
}) {
  const filtering = Boolean(searchQuery.trim() || selectedTags.length) || favoritesOnly;
  const isGallery = viewMode === "gallery";
  const pending = (filtering || isGallery) && !directory.projects;
  const title = recent ? "最近收录的黑客松与设计大赛" : "今年的黑客松与设计大赛";
  return <section id="hackathons" className="border-b border-border bg-bg-card/65 px-6 py-14 lg:px-12">
    <div className="mx-auto max-w-[1440px] space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div className="space-y-2">
          <p className="text-xs font-mono-meta text-muted">WING III · {year} 年</p>
          <h2 className="font-editorial text-3xl font-bold text-dark sm:text-4xl">{filtering || isGallery ? "黑客松与设计大赛" : title}</h2>
          <p className="max-w-[48rem] text-sm leading-relaxed text-secondary">{isGallery ? "跨届浏览赛事作品，优先展示截图和原始演示。" : recent && !filtering ? `${year} 年暂无收录，以下为最近收录的往届赛事。` : "最新届次排在前面。"}全馆检索可按关键词跨赛事找作品。打开赛事可筛选标签、核对奖项。</p>
        </div>
        <Link href="/hackathons/archive" className="rounded-full border border-border bg-surface px-4 py-2 text-sm underline-offset-4 hover:underline">往届赛事归档 →</Link>
      </header>
      {isGallery && projects.length > 0 && (
        <ProjectGallery projects={projects} filtering={filtering} projectQuery={projectQuery}
          selectedTags={selectedTags} onSelectTag={onSelectTag} />
      )}
      {pending && <p className="text-sm text-secondary">
        {directory.failed ? <button onClick={directory.retry}>作品索引加载失败，重试</button> : "正在加载作品索引…"}
      </p>}
      {isGallery && editions.length > 0 && <h3 className="font-editorial text-xl font-bold">{filtering ? "匹配的赛事" : title}</h3>}
      {editions.length > 0 ? <ul className="grid gap-3 sm:grid-cols-2">{editions.map(({ id, name, date, endDate, dateBasis, kind, projectCount }) => <li key={id}>
        <Link href={editionCatalogPath(id, kind)} className="block rounded-xl border border-border bg-surface p-5 hover:border-accent">
          <strong className="font-editorial text-xl">{name} <span aria-hidden="true">→</span></strong>
          <span className="mt-1 block text-sm text-secondary">{kind === "open-call" ? "赛事征集" : kind === "design-award" ? "设计大赛" : "黑客松"} · {kind === "open-call" ? "开放 " : ""}{dateBasis === "results" ? "结果公布 " : dateBasis === "shortlist" ? "入围公布 " : ""}<time dateTime={date}>{date}</time>{endDate && <> 至 <time dateTime={endDate}>{endDate}</time></>}{kind !== "open-call" && <> · {projectCount} 件精选作品</>}</span>
        </Link>
      </li>)}</ul> : null}
      {!isGallery && projects.length > 0 && <div>
        <h3 className="mb-3 font-editorial text-xl font-bold">赛事作品</h3>
        <ul className="grid gap-3 sm:grid-cols-2">{projects.map(project => <li key={project.path} className="rounded-xl border border-border bg-surface p-4">
          <Link href={project.path + "?" + projectQuery} className="mb-2 block hover:underline">
            <strong>{project.name}</strong>
            <span className="block text-sm text-secondary">{project.editionName}</span>
          </Link>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {project.tags.map(tag => (
              <TagChipButton key={tag} tag={tag} selected={hasTag(selectedTags, tag)} onSelectTag={onSelectTag} />
            ))}
          </div>
          <ProductBookmarkButton productId={project.path} productTitle={project.name} />
        </li>)}</ul>
      </div>}
      {!pending && !editions.length && !projects.length && <p className="text-sm text-secondary">
        {favoritesOnly ? "没有匹配的已收藏赛事作品。往届产品收藏仍在画夹里。" : "暂无匹配的赛事或作品，可查看往届归档。"}
      </p>}
    </div>
  </section>;
}
