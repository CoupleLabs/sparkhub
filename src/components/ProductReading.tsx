import type { SourceProduct } from "@/lib/source-product-record";

export default function ProductReading({ product }: { product: SourceProduct }) {
  const reading = product.reading;
  if (!reading) return null;
  return <a href={reading.url} target="_blank" rel="noreferrer" className="group block border-l-2 border-accent bg-bg-card/55 px-4 py-3">
    <span className="block text-xs text-secondary">{reading.publisher}</span>
    <strong className="mt-1 block font-editorial text-lg group-hover:text-accent">{reading.title} ↗</strong>
    <span className="mt-1 block text-sm leading-6 text-secondary">{reading.focus}</span>
  </a>;
}
