import type { ProductTopicId } from "./product-topics";
import type { CurationFields } from "./data";

export type SourceProduct = CurationFields & {
  category: "product";
  sourceId: string;
  slug: string;
  name: string;
  tagline: string;
  actionLabel: string;
  topicId: ProductTopicId;
  strength: string;
  tradeoff: string;
  screenshot?: { file: string; alt: string; credit: string; url: string; licenseUrl: string };
  reading?: { title: string; publisher: string; url: string; focus: string };
  directoryUrl?: string;
  discussionUrl?: string;
  projectUrl?: string;
  galleryUrl?: string;
  eventDate?: never;
  eventSource?: never;
};

export function defineSourceProduct(
  record: Omit<SourceProduct, "title" | "category" | "slug"> & { slug?: string },
  separator = "："
): SourceProduct {
  return {
    ...record,
    slug: record.slug ?? record.id,
    category: "product",
    title: record.name + separator + record.tagline,
  };
}
