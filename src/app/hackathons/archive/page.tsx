import Link from "next/link";
import ThemeToggleButton from "@/components/ThemeToggleButton";
import { hackathonEditions } from "@/lib/hackathons";
import { projectEditionSummaries } from "@/lib/project-catalog";
import { editionCatalogPath, splitCompetitionEditions } from "@/lib/project-index";
import { buildCanonicalUrl } from "@/lib/seo";

export const metadata = {
  title: "往届赛事归档 | SparkHub",
  description: "按年份浏览 SparkHub 的往届黑客松和设计大赛。",
  alternates: { canonical: buildCanonicalUrl("/hackathons/archive") },
};

export default function CompetitionArchivePage() {
  const year = new Date().getUTCFullYear();
  const editions = [
    ...projectEditionSummaries.map(entry => ({ ...entry, dateDisplay: entry.endDate ? `${entry.date} 至 ${entry.endDate}` : entry.date })),
    ...hackathonEditions.map(entry => ({ id: entry.id, name: entry.name, date: entry.startDate, endDate: entry.endDate, dateDisplay: entry.dateDisplay, projectCount: entry.products.length, dateBasis: undefined, kind: undefined })),
  ];
  const groups = Map.groupBy(splitCompetitionEditions(editions, year).archived, entry => (entry.endDate ?? entry.date).slice(0, 4));
  return <main className="mx-auto min-h-screen max-w-[1000px] space-y-8 px-5 py-8 text-dark sm:px-12">
    <nav aria-label="赛事归档导航" className="flex items-center justify-between gap-4">
      <Link href="/#hackathons" className="underline underline-offset-4">← 返回赛事展厅</Link><ThemeToggleButton />
    </nav>
    <header className="space-y-3 border-b border-border pb-5">
      <h1 className="font-editorial text-4xl font-bold">往届赛事归档</h1>
      <p className="text-secondary">往届资料从首页移到这里；赛事、作品详情和已收藏链接仍然保留。</p>
    </header>
    {[...groups.entries()].map(([eventYear, items]) => <section key={eventYear} className="space-y-4">
      <h2 className="font-editorial text-2xl font-bold">{eventYear} 年</h2>
      <ul className="grid gap-3 sm:grid-cols-2">{items.map(item => <li key={item.id}>
        <Link href={editionCatalogPath(item.id, item.kind)} className="block rounded-xl border border-border bg-surface p-4 hover:border-accent">
          <strong>{item.name}</strong><span className="block text-sm text-secondary">{item.kind === "open-call" ? "征集开放 " : ""}{item.dateBasis === "results" ? "结果公布 " : item.dateBasis === "shortlist" ? "入围公布 " : ""}{item.dateDisplay}{item.kind !== "open-call" && <> · {item.projectCount} 件馆藏</>}</span>
        </Link>
      </li>)}</ul>
    </section>)}
  </main>;
}
