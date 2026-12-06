import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SourceNavigation from "@/components/SourceNavigation";
import ProjectSpread from "@/components/ProjectSpread";
import ProductBookmarkButton from "@/components/ProductBookmarkButton";
import { CurationReturnLink, CurationShareButton } from "@/components/CurationDetailActions";
import { curationDetailPath, publishedCurations } from "@/lib/curation-details";
import { buildCanonicalUrl } from "@/lib/seo";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return publishedCurations.map(({ id }) => ({ id }));
}

async function getCuration(params: Props["params"]) {
  const { id } = await params;
  const item = publishedCurations.find(entry => entry.id === id);
  const path = curationDetailPath(id);
  if (!item || !path) notFound();
  return { item, url: buildCanonicalUrl(path) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { item, url } = await getCuration(params);
  const title = `${item.title} | SparkHub`;
  return {
    title, description: item.summary, alternates: { canonical: url },
    openGraph: { type: "article", title, description: item.summary, url },
  };
}

export default async function CurationDetailPage({ params }: Props) {
  const { item, url } = await getCuration(params);
  const titleParts = item.title.match(/^([^：]+)：(.+)$/);
  return (
    <main className="mx-auto w-full max-w-5xl px-5 pb-14 sm:px-10">
      <SourceNavigation><CurationReturnLink /></SourceNavigation>
      <article>
        <ProjectSpread classification={item.categoryLabel} name={titleParts?.[1] ?? item.title}>
          {titleParts && <p className="font-editorial text-lg font-semibold leading-snug text-dark sm:text-2xl">{titleParts[2]}</p>}
          <p>{item.creatorOrHost}</p>
          {item.eventDate && <p>大会排期：<time dateTime={item.eventDate}>{item.eventDate}</time></p>}
          <div className="mt-4 flex flex-wrap items-start gap-3">
            <ProductBookmarkButton productId={item.id} productTitle={item.title} variant="hero" />
            <CurationShareButton canonicalUrl={url} />
          </div>
        </ProjectSpread>
        <section className="max-w-prose space-y-3 py-6">
          <h2 className="font-editorial text-2xl font-bold">{item.category === "product" ? "这个工具做了什么" : "这项研究做了什么"}</h2>
          <p className="leading-8 text-secondary">{item.summary}</p>
          <ul aria-label="主题标签" className="flex flex-wrap gap-2 text-sm text-secondary">
            {item.tags.map(tag => <li key={tag} className="rounded-full border border-border px-3 py-1">{tag}</li>)}
          </ul>
        </section>
        <section className="max-w-prose space-y-3 rounded-2xl border border-border bg-surface p-5 sm:p-7">
          <h2 className="font-editorial text-2xl font-bold">策展手记</h2>
          <p className="leading-8 text-secondary">{item.curatorNote}</p>
        </section>
        <section className="max-w-prose space-y-3 py-6">
          <h2 className="font-editorial text-2xl font-bold">原始材料</h2>
          <ul className="flex flex-wrap gap-x-5 gap-y-3 text-sm underline underline-offset-4">
            <li><a href={item.href} target="_blank" rel="noreferrer">{item.sourceName} ↗</a></li>
            {item.eventSource && <li><a href={item.eventSource} target="_blank" rel="noreferrer">大会官方排期 ↗</a></li>}
          </ul>
        </section>
      </article>
    </main>
  );
}
