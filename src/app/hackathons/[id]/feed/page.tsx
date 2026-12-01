import Link from "next/link";
import { notFound } from "next/navigation";
import AtelierCover from "@/components/AtelierCover";
import SourceNavigation from "@/components/SourceNavigation";
import EditionProjects, { type ProjectSummary } from "@/components/EditionProjects";
import { getProjectEdition, projectEditions } from "@/lib/project-catalog";
import { getHackathonById, hackathonEditions } from "@/lib/hackathons";
import { editionFeedPath, editionPath } from "@/lib/project-index";
import { buildCanonicalUrl } from "@/lib/seo";

type Props = { params: Promise<{ id: string }> };
export function generateStaticParams() {
  return [...projectEditions, ...hackathonEditions].map(({ id }) => ({ id }));
}
export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const edition = getProjectEdition(id) ?? getHackathonById(id);
  if (!edition) notFound();
  return { title: `${edition.name} · 作品 Feed | SparkHub`, alternates: { canonical: buildCanonicalUrl(editionFeedPath(id)) } };
}

export default async function EditionFeed({ params }: Props) {
  const { id } = await params;
  const edition = getProjectEdition(id);
  const archive = getHackathonById(id);
  const event = edition ?? archive;
  if (!event) notFound();
  const works: ProjectSummary[] = edition ? edition.projects.map(({ slug, name, summary, takeaway, tags, award }) =>
    ({ slug, name, summary, takeaway, tags, award })) : archive!.products.map(item => ({
      slug: item.id, legacyProductId: item.id, name: item.title, summary: item.summary, takeaway: item.curatorCritique,
      tags: item.techStack, award: { label: item.award },
    }));
  const date = edition?.date ?? archive!.startDate;
  const end = edition?.endDate ?? archive?.endDate;
  const past = Number((end ?? date).slice(0, 4)) < new Date().getUTCFullYear();
  return <main className="mx-auto min-h-screen w-full max-w-6xl px-5 pb-12 sm:px-10">
    <SourceNavigation back={past ? { href: "/hackathons/archive", label: "返回往届赛事归档" } : { href: "/#hackathons", label: "返回赛事展厅" }} />
    <AtelierCover eyebrow="SPARKHUB ATELIER / 赛事作品 Feed" title={event.name} plate={<>
      <p className="font-editorial text-4xl italic sm:text-7xl">{String(works.length).padStart(2, "0")}<span className="ml-3 text-base not-italic">件收录作品</span></p>
      <p className="mt-4 border-t border-white/30 pt-3 text-sm">{event.location}</p>
    </>}>
      <p>{edition?.kind === "design-award" ? "设计大赛" : "黑客松"} · {edition?.dateBasis === "results" ? "结果公布 " : "举办 "}<time dateTime={date}>{date}</time>{end && <> 至 <time dateTime={end}>{end}</time></>}</p>
      <p className="hidden sm:block">{edition?.provenance ?? archive?.description}</p>
      <details className="sm:hidden"><summary className="cursor-pointer text-xs">收录说明</summary><p>{edition?.provenance ?? archive?.description}</p></details>
      <div className="flex flex-wrap gap-x-5 text-sm underline underline-offset-4">
        <a href="#edition-projects" className="font-semibold text-accent">浏览作品 ↓</a>
        <Link href={editionPath(id)}>赛事资料</Link>
        <a href={event.officialUrl}>主办方活动页 ↗</a>
        {edition && <a href={edition.galleryUrl}>{edition.galleryLabel ?? "查看官方完整展廊"} ↗</a>}
      </div>
    </AtelierCover>
    <EditionProjects editionId={id} projects={works} feed />
  </main>;
}
