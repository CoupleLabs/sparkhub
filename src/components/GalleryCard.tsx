import type { ReactNode } from "react";
import type { AccentTone } from "@/lib/data";
import { hasTag } from "@/lib/search-query";
import { TagChipButton } from "./CuratorialPrimitives";

const paper = {
  accent: "bg-accent-light",
  purple: "bg-purple-light",
  green: "bg-green-light",
  yellow: "bg-yellow-light",
};

export function GalleryPreview({ src, credit, source, licenseUrl, title, children }: {
  src: string;
  credit: string;
  source: string;
  licenseUrl: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <figure className="border-b border-border">
      <a href={src} target="_blank" rel="noreferrer" aria-label={`放大 ${title} 截图`}
        className="block aspect-[16/10] bg-bg-card p-2 focus-visible:outline-offset-[-3px]">
        {children}
      </a>
      <figcaption className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 py-2 text-xs leading-6 text-secondary">
        <span className="mr-auto">{credit}</span>
        <a href={source} target="_blank" rel="noreferrer" className="underline underline-offset-4">图片出处 ↗</a>
        <a href={licenseUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">许可说明 ↗</a>
      </figcaption>
    </figure>
  );
}

export default function GalleryCard({
  preview, accent, meta, title, summary, bookmark, tags, selectedTags, onSelectTag, children,
}: {
  preview?: ReactNode;
  accent: AccentTone;
  meta: string;
  title: ReactNode;
  summary: string;
  bookmark: ReactNode;
  tags: readonly string[];
  selectedTags: readonly string[];
  onSelectTag?: (tag: string) => void;
  children: ReactNode;
}) {
  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface [overflow-wrap:anywhere] transition-colors hover:border-dark/40">
      {preview}
      <div className={`space-y-3 p-5 ${preview ? "pb-0" : paper[accent]}`}>
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs leading-5 text-secondary">{meta}</p>
          <div className="shrink-0">{bookmark}</div>
        </div>
        <h3 className="font-editorial text-xl font-bold leading-snug text-dark hover:text-accent [&_button]:cursor-pointer [&_button]:text-left">
          {title} <span aria-hidden="true">→</span>
        </h3>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        {!preview && <p className="line-clamp-3 text-sm leading-relaxed text-secondary">{summary}</p>}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm leading-7 text-accent underline-offset-4 empty:hidden [&_a]:underline">
          {children}
        </div>
        <div className="mt-auto flex flex-wrap gap-1.5 border-t border-border pt-3 [&_button]:min-h-7">
          {tags.map(tag => (
            <TagChipButton key={tag} tag={tag} selected={hasTag(selectedTags, tag)} onSelectTag={onSelectTag} />
          ))}
        </div>
      </div>
    </article>
  );
}
