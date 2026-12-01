import Link from "next/link";
import { editionPath, matchEditionTitle, type ProjectEditionSummary } from "@/lib/project-index";

export default function HackathonSection({
  indexedEditions,
  year,
  searchQuery,
  favoritesOnly,
}: {
  indexedEditions: ProjectEditionSummary[];
  year: number;
  searchQuery: string;
  favoritesOnly: boolean;
}) {
  const visible = favoritesOnly ? [] : matchEditionTitle(indexedEditions, searchQuery);
  return <section id="hackathons" className="border-b border-border bg-bg-card/65 px-6 py-14 lg:px-12">
    <div className="mx-auto max-w-[1440px] space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div className="space-y-2">
          <p className="text-xs font-mono-meta text-muted">WING III · {year} 年</p>
          <h2 className="font-editorial text-3xl font-bold text-dark sm:text-4xl">今年的黑客松与设计大赛</h2>
          <p className="max-w-[48rem] text-sm leading-relaxed text-secondary">最新届次排在前面。打开赛事后可搜作品、按标签筛选和核对官方奖项。</p>
        </div>
        <Link href="/hackathons/archive" className="rounded-full border border-border bg-surface px-4 py-2 text-sm underline-offset-4 hover:underline">往届赛事归档 →</Link>
      </header>
      {visible.length > 0 ? <ul className="grid gap-3 sm:grid-cols-2">{visible.map(({ id, name, date, endDate, dateBasis, kind, projectCount }) => <li key={id}>
        <Link href={editionPath(id)} className="block rounded-xl border border-border bg-surface p-5 hover:border-accent">
          <strong className="font-editorial text-xl">{name} <span aria-hidden="true">→</span></strong>
          <span className="mt-1 block text-sm text-secondary">{kind === "design-award" ? "设计大赛" : "黑客松"} · {dateBasis === "results" ? "结果公布 " : ""}<time dateTime={date}>{date}</time>{endDate && <> 至 <time dateTime={endDate}>{endDate}</time></>} · {projectCount} 件精选作品</span>
        </Link>
      </li>)}</ul> : <p className="text-sm text-secondary">{favoritesOnly ? "往届收藏仍在画夹里，也可以通过归档进入。" : "没有符合条件的今年赛事。可以按届次名搜索，或者查看往届归档。"}</p>}
    </div>
  </section>;
}
