import Link from "next/link";
import type { relatedWorks } from "@/lib/related-works";
import EditionReturnLink from "./EditionReturnLink";
import styles from "./gallery.module.css";

type Related = ReturnType<typeof relatedWorks>;

export default function RelatedWorks({ recommendations, sharedProjects, editionId }: Related) {
  function section(title: string, items: Related["recommendations"], offset = 0) {
    if (!items.length) return null;
    return <section className={styles.related} aria-label={title}>
      <h2 className="font-editorial text-2xl font-bold">{title}</h2>
      <ul>{items.map((item, index) => {
        const number = offset + index + 1;
        return <li key={item.id} className="[overflow-wrap:anywhere]">
          <p className="text-sm leading-6 text-secondary">{item.reason}</p>
          <p id={`work-${number}`} className="mt-1 font-editorial text-xl font-semibold sm:text-2xl">
            {item.entry && item.entry.editionId === editionId
              ? <EditionReturnLink className="hover:underline" editionId={editionId} project={item.entry.project.slug}>{item.title}</EditionReturnLink>
              : <Link className="hover:underline" href={item.path}>{item.title}</Link>}
          </p>
          {item.summary && <p className={styles.abstract}>{item.summary}</p>}
          <p className="mt-2 text-sm">
            <a href={item.source} target="_blank" rel="noreferrer" aria-describedby={`work-${number}`}
              className="underline underline-offset-4">
              原始材料<span className="sr-only">（推荐第 {number} 件）</span> ↗
            </a>
            <span className="ml-2 text-xs text-secondary">{new URL(item.source).hostname}</span>
          </p>
        </li>;
      })}</ul>
    </section>;
  }

  return <>
    {section("延伸阅读", recommendations)}
    {section("按共同标签找类似作品", sharedProjects, recommendations.length)}
  </>;
}
