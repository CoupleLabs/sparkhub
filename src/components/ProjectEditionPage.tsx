import { editionFeedPath } from "@/lib/project-index";
import Link from "next/link";
import EditionProjects from "./EditionProjects";
import ThemeToggleButton from "./ThemeToggleButton";
import type { ProjectEdition } from "@/lib/project-index";

export default function ProjectEditionPage({ edition }: { edition: ProjectEdition }) {
  if (edition.kind === "open-call" && edition.call) {
    return <main className="mx-auto min-h-screen max-w-[1100px] space-y-8 px-5 py-8 text-dark sm:px-12 sm:py-12">
      <nav aria-label="赛事导航" className="flex items-center justify-between gap-3 text-sm">
        <Link className="underline underline-offset-4" href={Number(edition.date.slice(0, 4)) < new Date().getUTCFullYear() ? "/hackathons/archive" : "/#hackathons"}>← 返回赛事展厅</Link>
        <ThemeToggleButton />
      </nav>
      <header className="space-y-3 border-b border-border pb-6">
        <p className="text-sm text-secondary">赛事征集 · 开放 <time dateTime={edition.date}>{edition.date}</time> · {edition.location}</p>
        <h1 className="font-editorial text-3xl font-bold sm:text-5xl">{edition.name}</h1>
        <p className="font-semibold">截止：<time dateTime={edition.call.deadline}>{edition.call.deadlineLabel}</time></p>
        <p className="max-w-prose leading-7 text-secondary">{edition.provenance}</p>
        <div className="flex flex-wrap gap-4 text-sm underline underline-offset-4">
          <a href={edition.officialUrl}>中文征集规则 ↗</a>
          <a href={edition.galleryUrl}>{edition.galleryLabel} ↗</a>
        </div>
      </header>
      <div className="grid gap-4 sm:grid-cols-2">{edition.call.tracks.map(track =>
        <section key={track.title} className="space-y-3 rounded-2xl border border-border bg-surface p-5">
          <h2 className="font-editorial text-2xl font-bold">{track.title}</h2>
          <p className="leading-7 text-secondary">{track.summary}</p>
          <p className="leading-7 text-secondary">{track.note}</p>
          <a className="inline-block font-semibold text-accent underline underline-offset-4" href={track.url}>{track.label} ↗</a>
        </section>
      )}</div>
    </main>;
  }
  const summaries = edition.projects.map(({ slug, name, summary, tags, preview, youtubeDemoId, demoUrl, award }) => ({ slug, name, summary, tags, preview, youtubeDemoId, demoUrl, award: award ? { label: award.label, overallRank: award.overallRank } : undefined }));
  return (
    <main className="mx-auto min-h-screen max-w-[1100px] space-y-9 px-5 py-8 text-dark sm:px-12 sm:py-12">
      <nav aria-label="赛事导航" className="flex items-center justify-between text-sm">
        <Link className="underline underline-offset-4" href={Number((edition.endDate ?? edition.date).slice(0, 4)) < new Date().getUTCFullYear() ? "/hackathons/archive" : "/#hackathons"}>← 返回赛事展厅</Link>
        <ThemeToggleButton />
      </nav>
      <header className="space-y-3 border-b border-border pb-6">
        <p className="text-sm text-secondary">{edition.kind === "design-award" ? "设计大赛" : "黑客松"} · {edition.dateBasis === "results" ? "结果公布 " : edition.dateBasis === "shortlist" ? "入围公布 " : "举办 "}<time dateTime={edition.date}>{edition.date}</time>{edition.endDate && <> 至 <time dateTime={edition.endDate}>{edition.endDate}</time></>} · {edition.location}</p>
        <h1 className="font-editorial text-3xl font-bold sm:text-5xl">{edition.name}</h1>
        <p className="text-sm leading-relaxed text-secondary">这里是已核验的精选作品，不是完整排名。{edition.kind !== "design-award" && "参赛作品不代表已商用。"}{edition.provenance}</p>
        <div className="flex flex-wrap gap-5 text-sm">
          <Link className="font-semibold text-accent hover:underline" href={editionFeedPath(edition.id)}>浏览本届作品 Feed →</Link>
          <a className="underline underline-offset-4" href={edition.officialUrl}>{edition.dateBasis ? "主办方资料" : "主办方活动页"} ↗</a>
          <a className="underline underline-offset-4" href={edition.galleryUrl}>{edition.galleryLabel ?? "查看官方完整展廊"} ↗</a>
        </div>
      </header>
      <EditionProjects editionId={edition.id} projects={summaries} />
    </main>
  );
}
