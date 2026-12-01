import Link from "next/link";
import { notFound } from "next/navigation";
import ProductScreenshot from "@/components/ProductScreenshot";
import SourceNavigation from "@/components/SourceNavigation";
import ProductBookmarkButton from "@/components/ProductBookmarkButton";
import { productSources, sourceProducts, sourcePath, sourceProductPath } from "@/lib/source-products";
import { buildCanonicalUrl } from "@/lib/seo";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return productSources.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const source = productSources.find(item => item.id === id);
  if (!source) notFound();
  const url = buildCanonicalUrl(sourcePath(id));
  const title = `${source.name} · 收录产品 | SparkHub`;
  return {
    title, description: source.summary, alternates: { canonical: url },
    openGraph: { title, description: source.summary, url },
    twitter: { card: "summary", title, description: source.summary },
  };
}

export default async function SourcePage({ params }: Props) {
  const { id } = await params;
  const source = productSources.find(item => item.id === id);
  if (!source) notFound();
  const products = sourceProducts.filter(product => product.sourceId === id);
  return (
    <main className="mx-auto w-full max-w-5xl px-5 pb-14 sm:px-10">
      <SourceNavigation />
      <header className="border-b border-border py-7 sm:py-12">
        <p className="mb-3 text-sm font-medium text-accent">产品网站</p>
        <h1 className="font-editorial text-4xl font-bold sm:text-6xl">{source.name}</h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-secondary">{source.summary}</p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <a href={source.url} target="_blank" rel="noreferrer" className="text-sm underline underline-offset-4">访问原站 ↗</a>
          <ProductBookmarkButton productId={source.id} productTitle={source.name} />
        </div>
      </header>
      <section className="pt-6 sm:pt-8" aria-labelledby="products-heading">
        <h2 id="products-heading" className="mb-4 font-editorial text-2xl font-bold">收录产品 <span className="text-base font-normal text-secondary">({products.length})</span></h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {products.map(product => (
            <li key={product.id} id={product.id} className="scroll-mt-6">
              <Link href={sourceProductPath(product)} className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-accent sm:p-6">
                {product.screenshot && <div className="mb-4 h-40 rounded-xl bg-bg-card p-2"><ProductScreenshot shot={product.screenshot} /></div>}
                <span className="text-xs text-secondary">{product.categoryLabel}</span>
                <h3 className="mt-3 font-editorial text-3xl font-bold group-hover:text-accent">{product.name}</h3>
                <p className="mb-5 mt-2 text-secondary">{product.tagline}</p>
                <span className="mt-auto border-t border-border pt-3 text-sm font-medium text-accent">查看产品详情 →</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
