import ProductReading from "@/components/ProductReading";
import Link from "next/link";
import { notFound } from "next/navigation";
import SourceNavigation from "@/components/SourceNavigation";
import ProductScreenshot from "@/components/ProductScreenshot";
import { productTopics, topicPath } from "@/lib/product-topics";
import { sourceProducts, sourceProductPath } from "@/lib/source-products";
import { buildCanonicalUrl } from "@/lib/seo";

type Props = { params: Promise<{ id: string }> };
export function generateStaticParams() { return productTopics.map(({ id }) => ({ id })); }
export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const topic = productTopics.find(item => item.id === id);
  if (!topic) notFound();
  return { title: `${topic.title} · 产品对比 | SparkHub`, description: topic.intro, alternates: { canonical: buildCanonicalUrl(topicPath(topic.id)) } };
}
export default async function Topic({ params }: Props) {
  const { id } = await params;
  const topic = productTopics.find(item => item.id === id);
  if (!topic) notFound();
  const products = sourceProducts.filter(item => item.topicId === id);
  return <main className="mx-auto w-full max-w-6xl px-5 pb-16 sm:px-10">
    <SourceNavigation />
    <header className="my-6 space-y-4 rounded-3xl bg-darkroom px-6 py-9 text-darkroom-fg sm:px-10 sm:py-14">
      <p className="font-mono-meta text-xs text-[#efb09d]">产品专题 / {topic.en}</p>
      <h1 className="font-editorial text-4xl font-bold sm:text-6xl">{topic.title}</h1>
      <p className="max-w-2xl text-sm leading-7 text-white/80 sm:text-base">{topic.intro}</p>
    </header>
    <h2 className="mb-5 font-editorial text-2xl font-bold">产品对比 · {topic.question}</h2>
    <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{products.map(product =>
      <li key={product.id} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface">
        {product.screenshot ? (
          <Link aria-label={`查看 ${product.name} 界面与分析`} href={sourceProductPath(product)} className="block h-44 border-b border-border bg-bg-card p-3">
            <ProductScreenshot shot={product.screenshot} />
          </Link>
        ) : product.galleryUrl && (
          <a href={product.galleryUrl} target="_blank" rel="noreferrer" className="grid h-44 content-center gap-2 border-b border-border bg-accent-light p-6 hover:underline">
            <span className="text-xs font-medium text-accent">{product.name} · 官方图解</span>
            <span className="font-editorial text-2xl leading-snug">查看界面操作步骤 ↗</span>
          </a>
        )}
        <div className="flex flex-1 flex-col gap-4 p-5">
          <div><span className="text-xs font-medium text-accent">{product.categoryLabel}</span>
            <h3 className="mt-1 font-editorial text-2xl font-bold"><Link href={sourceProductPath(product)}>{product.name}</Link></h3></div>
          <dl className="space-y-3 text-sm leading-6">{[["做什么", product.tagline], ["优势", product.strength], ["取舍", product.tradeoff]].map(([label, value]) =>
            <div key={label}><dt className="font-semibold">{label}</dt><dd className="text-secondary">{value}</dd></div>)}</dl>
          <ProductReading product={product} />
          <Link href={sourceProductPath(product)} className="mt-auto border-t border-border pt-3 text-sm text-accent">阅读产品分析 →</Link>
        </div>
      </li>)}</ul>
    <section className="mt-8 max-w-3xl border-l-4 border-accent bg-surface p-5 sm:p-7">
      <h2 className="font-editorial text-2xl font-bold">做第一个原型时，可以这样验证</h2>
      <p className="mt-2 leading-7 text-secondary">{topic.prototype}</p>
    </section>
    <nav aria-label="其他产品专题" className="mt-8 flex flex-wrap gap-4 border-t border-border pt-4 text-sm">
      {productTopics.filter(item => item.id !== id).map(item => <Link key={item.id} href={topicPath(item.id)} className="underline underline-offset-4">{item.title} →</Link>)}
    </nav>
  </main>;
}
