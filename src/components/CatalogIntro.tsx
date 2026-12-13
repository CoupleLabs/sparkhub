"use client";

import { hasTag } from "@/lib/search-query";
import Link from "next/link";
import { productTopics, topicPath } from "@/lib/product-topics";
import { hotTags } from "@/lib/data";

export default function CatalogIntro({ filterQuery, searchQuery, onSearchChange, selectedTags, onSelectTag }: {
  filterQuery: string;
  searchQuery: string;
  selectedTags: readonly string[];
  onSelectTag: (tag: string) => void;
  onSearchChange: (value: string) => void;
}) {
  return (
    <div id="top" className="mx-auto max-w-[1440px] space-y-4 px-6 py-6 lg:px-12">
      <Link href={filterQuery ? `/?${filterQuery}` : "/"} className="text-sm text-secondary hover:underline">返回策展首页</Link>
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="font-editorial text-3xl font-bold">完整馆藏目录</h1>
        <input type="text" value={searchQuery} onChange={event => onSearchChange(event.target.value)}
          onKeyDown={event => { if (event.key === "Escape") onSearchChange(""); }}
          aria-label="检索全馆灵感与作品" placeholder="检索全馆灵感与作品"
          className="w-full rounded-full border border-border bg-surface px-4 py-2 text-sm sm:w-80" />
      </div>
      <details className="rounded-xl border border-border bg-surface px-4 py-2.5 text-sm">
        <summary className="cursor-pointer font-semibold">按设计需求浏览 · {productTopics.length} 个对比专题</summary>
        <nav aria-label="设计参考专题" className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
          {productTopics.map(topic => <Link key={topic.id} className="rounded-full border border-border px-3 py-1 hover:border-accent hover:text-accent" href={topicPath(topic.id)}>{topic.title} →</Link>)}
        </nav>
      </details>
      <div className="flex flex-wrap gap-2" aria-label="热门标签">
        {hotTags.map(tag => (
          <button type="button" key={tag.label} aria-pressed={hasTag(selectedTags, tag.label)}
            onClick={() => onSelectTag(tag.label)}
            className="rounded-full border border-border bg-surface px-3 py-1 text-xs hover:border-accent aria-pressed:bg-dark aria-pressed:text-surface">
            #{tag.label}
          </button>
        ))}
      </div>
    </div>
  );
}
