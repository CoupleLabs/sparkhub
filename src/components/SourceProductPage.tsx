import AtelierCover from "./AtelierCover";
import ProductReading from "./ProductReading";
import Link from "next/link";
import ProductScreenshot, { screenPath } from "./ProductScreenshot";
import { productTopics, topicPath } from "@/lib/product-topics";
import { sourcePath, sourceProductPath, sourceProducts } from "@/lib/source-products";
import type { SourceProduct } from "@/lib/source-product-record";
import type { InspirationSource } from "@/lib/sources";
import ProductBookmarkButton from "./ProductBookmarkButton";
import SourceNavigation from "./SourceNavigation";

export default function SourceProductPage({ product, source }: { product: SourceProduct; source: InspirationSource }) {
  const topic = productTopics.find(item => item.id === product.topicId)!;
  const related = sourceProducts.filter(item => item.id !== product.id)
    .map(item => ({ item, shared: product.tags.filter(tag => item.tags.includes(tag)) }))
    .filter(({ item, shared }) => item.topicId === product.topicId || shared.length > 0)
    .sort((a, b) => b.shared.length - a.shared.length).slice(0, 4);
  const siblings = sourceProducts.filter(item => item.sourceId === source.id && item.id !== product.id && !related.some(entry => entry.item.id === item.id));
  const shot = product.screenshot;
  const plate = shot ? (
    <figure>
      <a className="block rounded-lg bg-white/95 p-2 shadow-lg" href={screenPath(shot.file)} target="_blank" rel="noreferrer" aria-label={`放大 ${product.name} 官方截图`}>
        <ProductScreenshot shot={shot} large />
      </a>
      <figcaption className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-white/85">
        <span>官方截图 · {shot.credit}</span><a href={shot.url} className="underline">图片出处 ↗</a><a href={shot.licenseUrl} className="underline">许可说明 ↗</a>
      </figcaption>
    </figure>
  ) : (
    <aside>
      <h2 className="font-mono-meta text-xs text-[#efb09d]">策展手记</h2>
      <p className="mt-3 font-editorial text-xl leading-relaxed">{product.curatorNote}</p>
    </aside>
  );
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-14 sm:px-10">
      <SourceNavigation back={{ href: sourcePath(source.id) + "#" + product.id, label: source.name }} />
      <article className="pb-2">
        <AtelierCover eyebrow={product.categoryLabel} title={product.name} plate={plate}>
          <p className="font-editorial text-xl leading-snug text-dark sm:text-2xl">{product.tagline}</p>
          <p>{product.creatorOrHost}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a href={product.href} target="_blank" rel="noreferrer" className="rounded-full bg-dark px-5 py-2.5 text-sm font-medium text-surface hover:bg-accent hover:text-white">{product.actionLabel} ↗</a>
            {product.galleryUrl && <a href={product.galleryUrl} target="_blank" rel="noreferrer" className="text-sm underline underline-offset-4">查看官方界面截图 ↗</a>}
            {product.projectUrl && <a href={product.projectUrl} target="_blank" rel="noreferrer" className="text-sm underline underline-offset-4">进入项目主页 ↗</a>}
            {product.discussionUrl && <a href={product.discussionUrl} target="_blank" rel="noreferrer" className="text-sm underline underline-offset-4">查看发布讨论 ↗</a>}
            <ProductBookmarkButton productId={product.id} productTitle={product.name} />
          </div>
        </AtelierCover>
        <section className="max-w-2xl py-6 sm:py-8">
          <h2 className="font-editorial text-2xl font-bold">产品怎么用</h2>
          <p className="mt-3 leading-8 text-secondary">{product.summary}</p>
          <ul aria-label="产品标签" className="mt-4 flex flex-wrap gap-2">
            {product.tags.map(tag => <li key={tag}><Link href={`/catalog?q=${encodeURIComponent(tag)}`} className="text-sm text-secondary underline decoration-border underline-offset-4 hover:text-accent">#{tag}</Link></li>)}
          </ul>
        </section>
        {shot && <section className="max-w-2xl rounded-r-xl border-l-4 border-accent bg-surface p-5 sm:p-6">
          <h2 className="font-editorial text-xl font-bold">策展手记</h2>
          <p className="mt-2 leading-8 text-secondary">{product.curatorNote}</p>
        </section>}
        <section className="mt-7 grid gap-4 sm:grid-cols-2" aria-label="优势与取舍">
          <div className="rounded-2xl border border-border bg-surface p-5"><h2 className="font-editorial text-xl font-bold text-green">优势</h2><p className="mt-2 text-sm leading-7">{product.strength}</p></div>
          <div className="rounded-2xl border border-border bg-surface p-5"><h2 className="font-editorial text-xl font-bold text-accent">取舍</h2><p className="mt-2 text-sm leading-7">{product.tradeoff}</p></div>
        </section>
        {product.reading && <section className="mt-7">
          <h2 className="mb-3 font-editorial text-2xl font-bold">相关帖子与界面解读</h2>
          <ProductReading product={product} />
        </section>}
      </article>
      <section className="mt-6 rounded-2xl bg-darkroom p-6 text-darkroom-fg">
        <Link href={topicPath(topic.id)} className="font-editorial text-2xl hover:underline">{topic.title} · 同类产品对比 →</Link>
        <ul className="mt-4 space-y-3 text-sm">{related.map(({ item, shared }) => <li key={item.id}>
          <Link href={sourceProductPath(item)} className="hover:underline"><strong>{item.name}</strong> · {item.tagline}</Link>
          <span className="mt-1 block text-xs text-white/65">{shared.length ? "共同标签 · " + shared.join(" / ") : "同一专题 · " + topic.title}</span>
        </li>)}</ul>
      </section>
      {siblings.length > 0 && <section className="mt-8 border-t border-border pt-5">
        <h2 className="text-sm font-medium text-secondary">来自{source.name}的其他产品</h2>
        <ul className="mt-3 space-y-3">{siblings.map(item => <li key={item.id}>
          <Link href={sourceProductPath(item)} className="text-dark hover:text-accent"><strong>{item.name}</strong> · {item.tagline} →</Link>
        </li>)}</ul>
      </section>}
    </main>
  );
}
