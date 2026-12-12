import { curationDetailPath, publishedCurations } from "@/lib/curation-details";
import { productTopics, topicPath } from "@/lib/product-topics";
import { productSources, sourceProducts, sourceProductPath, sourcePath } from "@/lib/source-products";
import { projectEditions } from "@/lib/project-catalog";
import { editionFeedPath, editionPath, projectPath } from "@/lib/project-index";
import type { MetadataRoute } from "next";
import { allHackathonProducts, hackathonEditions } from "@/lib/hackathons";
import { buildCanonicalUrl } from "@/lib/seo";

export const dynamic = "force-static";


export default function sitemap(): MetadataRoute.Sitemap {
  const routes: MetadataRoute.Sitemap = [
    {
      url: buildCanonicalUrl("/"),
      changeFrequency: "daily",
      priority: 1,
    },
    { url: buildCanonicalUrl("/catalog") },
    { url: buildCanonicalUrl("/hackathons/archive") },
    ...hackathonEditions.map((edition) => ({
      url: buildCanonicalUrl(`/hackathons/${edition.id}`),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...projectEditions.flatMap(edition => [
      { url: buildCanonicalUrl(editionPath(edition.id)) },
      ...edition.projects.map(project => ({ url: buildCanonicalUrl(projectPath(edition.id, project.slug)) })),
    ]),
    ...[...projectEditions.filter(edition => edition.kind !== "open-call"), ...hackathonEditions].map(edition => ({ url: buildCanonicalUrl(editionFeedPath(edition.id)) })),
    ...productTopics.map(topic => ({ url: buildCanonicalUrl(topicPath(topic.id)) })),
    ...productSources.map(source => ({ url: buildCanonicalUrl(sourcePath(source.id)) })),
    ...publishedCurations.map(item => ({ url: buildCanonicalUrl(curationDetailPath(item.id)) })),
    ...sourceProducts.map(product => ({ url: buildCanonicalUrl(sourceProductPath(product)) })),
    ...allHackathonProducts.map((product) => ({
      url: buildCanonicalUrl(`/products/${product.id}`),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ];

  return routes;
}
