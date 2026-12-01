import { dailyCurations } from "./data";
import type { SourceProduct } from "./source-product-record";
import { inspirationSources } from "./sources";

export const sourceProducts = dailyCurations.filter((item): item is SourceProduct => "sourceId" in item);

export const productSources = inspirationSources.filter(source =>
  sourceProducts.some(product => product.sourceId === source.id)
);

export const sourcePath = (id: string) => `/sources/${id}`;
export const sourceProductPath = (product: SourceProduct) => `/products/${product.slug}`;

export function sourceProductDetailPath(id: string) {
  const product = sourceProducts.find(item => item.id === id);
  return product && sourceProductPath(product);
}
