import ProductBookmarkButton from "@/components/ProductBookmarkButton";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjectEdition, projectEditions } from "@/lib/project-catalog";
import { projectPath, relatedProjects } from "@/lib/project-index";
import { buildCanonicalUrl } from "@/lib/seo";
import EditionReturnLink from "@/components/EditionReturnLink";
import SourceNavigation from "@/components/SourceNavigation";
import ProjectSpread from "@/components/ProjectSpread";
import ProjectPlate from "@/components/ProjectPlate";
import styles from "@/components/gallery.module.css";
import { editionFeedPath } from "@/lib/project-index";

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
  return <main className="mx-auto min-h-screen max-w-6xl space-y-7 px-5 pb-12 text-dark sm:px-10">
    <SourceNavigation><EditionReturnLink editionId={id} /></SourceNavigation>
    <ProjectSpread name={project.name} classification={edition.kind === "design-award" ? "设计赛事作品" : "参赛原型"}
      visual={project.preview ? <figure>
        <Image src={base + project.preview.path} alt={project.preview.alt} width={1000} height={600} className="h-auto w-full rounded-xl" />
        <figcaption className="mt-2 text-xs text-secondary">{project.preview.credit} · <a className="underline" href={project.preview.licenseUrl}>授权说明</a></figcaption>
      </figure> : <ProjectPlate editionId={id} slug={slug} large />}>
      <Link className="text-sm text-secondary hover:underline" href={editionFeedPath(id)}>{edition.name}</Link>
      <p className={styles.deck}>{project.summary}</p>
      {project.award && <p className={styles.awardLine}>{project.award.label}</p>}
      <ul aria-label="项目标签">{project.tags.map(tag => <li key={tag}><Link href={`${editionFeedPath(id)}?tag=${encodeURIComponent(tag)}`}>#{tag}</Link></li>)}</ul>
      <div className={styles.actions}>
        {project.demoUrl && <a className={styles.primary} href={project.demoUrl}>打开原始演示 ↗</a>}
        <a className={project.demoUrl ? styles.secondary : styles.primary} href={project.sourceUrl}>查看原项目{project.award && !project.award.url && !project.demoUrl ? "与奖项依据" : ""} ↗</a>
        <ProductBookmarkButton productId={projectPath(id, slug)} productTitle={project.name} />
      </div>
      {(project.award?.url || (project.demoUrl && project.award)) && <div className={styles.sourceLinks}>
        {project.award?.url ? <a href={project.award.url}>核对官方奖项 ↗</a> : <a href={edition.galleryUrl}>查活动清单与奖项 ↗</a>}
      </div>}
    </ProjectSpread>
    <section className={styles.notes}><h2>策展手记</h2><p className="font-editorial">{project.takeaway}</p></section>
    {similar.length > 0 && <section className={styles.related}>
      <h2 className="font-editorial text-2xl font-bold">按共同标签找类似作品</h2>
      <ul>{similar.map(item => <li key={item.editionId + "/" + item.project.slug}>
        <p className={styles.match}>共同标签 · {item.shared.join(" / ")}</p>
        <Link className="font-editorial" href={projectPath(item.editionId, item.project.slug)}>{item.project.name} <span aria-hidden="true">↗</span></Link>
        <p className={styles.abstract}>{item.project.summary}</p>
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
