import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "@/components/gallery.module.css";
import SourceNavigation from "@/components/SourceNavigation";
import EditionProjects, { type ProjectSummary } from "@/components/EditionProjects";
import { getProjectEdition, projectEditions } from "@/lib/project-catalog";
import { getHackathonById, hackathonEditions } from "@/lib/hackathons";
import { editionFeedPath, editionPath } from "@/lib/project-index";
import { buildCanonicalUrl } from "@/lib/seo";

type Props = { params: Promise<{ id: string }> };
export function generateStaticParams() {
  return [...projectEditions.filter(edition => edition.kind !== "open-call"), ...hackathonEditions].map(({ id }) => ({ id }));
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
  const works: ProjectSummary[] = edition ? edition.projects.map(({ slug, name, summary, tags, award, preview, youtubeDemoId, demoUrl }) =>
    ({ slug, name, summary, tags, award, preview, youtubeDemoId, demoUrl })) : archive!.products.map(item => ({
      slug: item.id, legacyProductId: item.id, name: item.title, summary: item.summary,
      tags: item.techStack, award: { label: item.award },
    }));
  const date = edition?.date ?? archive!.startDate;
  const end = edition?.endDate ?? archive?.endDate;
  const past = Number((end ?? date).slice(0, 4)) < new Date().getUTCFullYear();
  return <main className="mx-auto min-h-screen w-full max-w-6xl px-5 pb-12 sm:px-10">
    <SourceNavigation back={past ? { href: "/hackathons/archive", label: "返回往届赛事归档" } : { href: "/#hackathons", label: "返回赛事展厅" }} />
    <header className={styles.editionTitle}>
      <div>
        <p className={styles.eyebrow}>{edition?.kind === "design-award" ? "设计大赛" : "黑客松"} · {event.location}</p>
        <h1 className="font-editorial">{event.name}</h1>
        <p className={styles.dates}>{edition?.kind === "design-award" ? "设计大赛" : "黑客松"} · {edition?.dateBasis === "results" ? "结果公布 " : edition?.dateBasis === "shortlist" ? "入围公布 " : "举办 "}<time dateTime={date}>{date}</time>{end && <> 至 <time dateTime={end}>{end}</time></>}</p>
      </div>
      <div className={styles.editionNote}>
        <p>{edition?.provenance ?? archive?.description}</p>
        <div className={styles.sourceLinks}>
          <Link href={editionPath(id)}>赛事资料</Link>
          <a href={event.officialUrl}>主办方活动页 ↗</a>
          {edition && <a href={edition.galleryUrl}>{edition.galleryLabel ?? "查看官方完整展廊"} ↗</a>}
        </div>
      </div>
    </header>
    <EditionProjects editionId={id} projects={works} feed />
  </main>;
}
