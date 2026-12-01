import ProductBookmarkButton, { DetailFolioButton } from "@/components/ProductBookmarkButton";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjectEdition, projectEditions } from "@/lib/project-catalog";
import { projectPath, relatedProjects } from "@/lib/project-index";
import { buildCanonicalUrl } from "@/lib/seo";
import EditionReturnLink from "@/components/EditionReturnLink";
import ThemeToggleButton from "@/components/ThemeToggleButton";

type Props = { params: Promise<{ id: string; slug: string }> };
export function generateStaticParams() {
  return projectEditions.flatMap(edition => edition.projects.map(project => ({ id: edition.id, slug: project.slug })));
}
export async function generateMetadata({ params }: Props) {
  const { id, slug } = await params;
  const edition = getProjectEdition(id);
  const project = edition?.projects.find(p => p.slug === slug);
  return project ? {
    title: `${project.name} · ${edition?.kind === "design-award" ? "设计赛事作品" : "黑客松作品"} | SparkHub`,
    description: project.summary,
    alternates: { canonical: buildCanonicalUrl(projectPath(id, slug)) },
  } : {};
}
export default async function ProjectDetail({ params }: Props) {
  const { id, slug } = await params;
  const edition = getProjectEdition(id);
  const project = edition?.projects.find(candidate => candidate.slug === slug);
  if (!edition || !project) notFound();
  const position = edition.projects.indexOf(project);
  const previous = edition.projects[position - 1];
  const next = edition.projects[position + 1];
  const similar = relatedProjects(projectEditions, id, project);
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return <main className="mx-auto min-h-screen max-w-[880px] space-y-8 px-5 py-8 text-dark sm:px-12 sm:py-12">
    <nav aria-label="项目导航" className="flex items-center justify-between text-sm">
      <EditionReturnLink editionId={id} /><div className="flex items-center gap-2"><DetailFolioButton /><ThemeToggleButton /></div>
    </nav>
    <header className="space-y-3 border-b border-border pb-6">
      <p className="text-sm text-secondary">{edition.name} · {edition.kind === "design-award" ? "设计赛事作品" : "参赛原型"}</p>
      <h1 className="font-editorial text-4xl font-bold">{project.name}</h1>
      <ProductBookmarkButton productId={projectPath(id, slug)} productTitle={project.name} />
      {project.award && <p className="text-sm font-semibold text-accent">{project.award.label}</p>}
      <ul aria-label="项目标签" className="flex flex-wrap gap-2">
        {project.tags.map(tag => <li key={tag}><Link href={`/hackathons/${id}?tag=${encodeURIComponent(tag)}`} className="inline-block rounded-full border border-border px-2 py-1 text-xs">#{tag}</Link></li>)}
      </ul>
    </header>
    <section className="space-y-2"><h2 className="font-editorial text-2xl font-bold">这个项目做什么</h2><p className="leading-relaxed text-secondary">{project.summary}</p></section>
    <section className="space-y-2 rounded-xl border border-border bg-surface p-5"><h2 className="font-editorial text-2xl font-bold">策展分析：值得借鉴的做法</h2><p className="leading-relaxed text-secondary">{project.takeaway}</p></section>
    <section className="space-y-2">
      <h2 className="font-editorial text-2xl font-bold">原始材料</h2>
      {project.preview ? <figure className="space-y-2">
        <Image src={base + project.preview.path} alt={project.preview.alt} width={1000} height={600} className="h-auto max-w-full rounded-xl" />
        <figcaption className="text-sm text-secondary">{project.preview.credit} · <a className="underline" href={project.preview.licenseUrl}>授权说明</a></figcaption>
      </figure> : <p className="text-sm text-secondary">本站没有转载授权的截图。请到原项目页查看团队公开的图片或演示（如有）。</p>}
      <div className="flex flex-wrap gap-4">
        <a className="text-sm underline underline-offset-4" href={project.sourceUrl}>查看原项目{project.award && !project.award.url && !project.demoUrl ? "与奖项依据" : ""} ↗</a>
        {project.demoUrl && <a className="text-sm underline underline-offset-4" href={project.demoUrl}>打开原始演示 ↗</a>}
        {project.award?.url && <a className="text-sm underline underline-offset-4" href={project.award.url}>核对官方奖项 ↗</a>}
        {project.demoUrl && project.award && !project.award.url && <a className="text-sm underline underline-offset-4" href={edition.galleryUrl}>查活动清单与奖项 ↗</a>}
      </div>
    </section>
    {similar.length > 0 && <section className="space-y-3 border-t border-border pt-6">
      <h2 className="font-editorial text-2xl font-bold">按共同标签找类似作品</h2>
      <ul className="space-y-2">{similar.map(item => <li key={item.editionId + "/" + item.project.slug} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <Link className="underline underline-offset-4" href={projectPath(item.editionId, item.project.slug)}>{item.project.name}</Link>
        <p className="basis-full text-sm leading-relaxed text-secondary">{item.project.summary}</p>
        <span className="text-sm text-secondary">共同标签：{item.shared.join("、")}</span>
      </li>)}</ul>
    </section>}
    {edition.projects.length > 1 && <nav aria-label="连续浏览同届作品" className="space-y-3 rounded-2xl border border-border bg-surface p-5">
      <p className="text-sm text-secondary">{edition.name} · 第 {position + 1} / {edition.projects.length} 件作品</p>
      <div className="flex flex-wrap justify-between gap-4">
        {previous && <EditionReturnLink editionId={id} project={previous.slug}>← 上一件 · {previous.name}</EditionReturnLink>}
        {next && <EditionReturnLink editionId={id} project={next.slug}>下一件 · {next.name} →</EditionReturnLink>}
      </div>
    </nav>}
  </main>;
}
