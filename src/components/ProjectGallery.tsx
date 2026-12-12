"use client";

import { useState } from "react";
import Image from "next/image";
import type { SearchableProject } from "@/lib/project-index";
import { SectionExpandToggle } from "./CuratorialPrimitives";
import GalleryCard, { GalleryPreview } from "./GalleryCard";
import ProductBookmarkButton from "./ProductBookmarkButton";

const INITIAL_VISIBLE_COUNT = 6;

function mediaPriority(project: SearchableProject) {
  return project.preview ? 2 : project.demoUrl ? 1 : 0;
}

export default function ProjectGallery({
  projects, projectQuery, filtering, selectedTags, onSelectTag,
}: {
  projects: SearchableProject[];
  projectQuery: string;
  filtering: boolean;
  selectedTags: readonly string[];
  onSelectTag: (tag: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const ordered = [...projects].sort((a, b) => mediaPriority(b) - mediaPriority(a));
  const canCollapse = !filtering && ordered.length > INITIAL_VISIBLE_COUNT;
  const visible = canCollapse && !expanded ? ordered.slice(0, INITIAL_VISIBLE_COUNT) : ordered;
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

  return (
    <div>
      <h3 className="mb-4 font-editorial text-xl font-bold">赛事作品 · {ordered.length} 件</h3>
      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map(({ path, name, editionName, tags, summary, sourceUrl, demoUrl, preview }) => (
          <li key={path}>
            <GalleryCard
              preview={preview && (
                <GalleryPreview src={base + preview.path} title={name} credit={preview.credit}
                  source={demoUrl ?? sourceUrl} licenseUrl={preview.licenseUrl}>
                  <Image src={base + preview.path} alt={preview.alt} width={1000} height={600}
                    sizes="(max-width: 640px) 90vw, 460px" className="h-full w-full object-contain" />
                </GalleryPreview>
              )}
              accent={demoUrl ? "purple" : "green"}
              meta={editionName}
              title={<a href={base + path + "?" + projectQuery}>{name}</a>}
              summary={summary}
              bookmark={<ProductBookmarkButton productId={path} productTitle={name} />}
              tags={tags}
              selectedTags={selectedTags}
              onSelectTag={onSelectTag}
            >
              {demoUrl && <a href={demoUrl} target="_blank" rel="noreferrer">原始演示 ↗</a>}
              <a href={sourceUrl} target="_blank" rel="noreferrer">作品来源 ↗</a>
            </GalleryCard>
          </li>
        ))}
      </ul>
      {canCollapse && (
        <SectionExpandToggle expanded={expanded} onToggle={() => setExpanded(!expanded)}
          collapseLabel="收起部分赛事作品 ↑" expandLabel={`展开全部 ${ordered.length} 件赛事作品 ↓`} />
      )}
    </div>
  );
}
