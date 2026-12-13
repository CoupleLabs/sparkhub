"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { parseFilterSearchParams, serializeFilterSearchParams } from "@/lib/filters";

const subscribe = (listener: () => void) => {
  window.addEventListener("popstate", listener);
  return () => window.removeEventListener("popstate", listener);
};

function useCurationNavigation() {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  const params = new URLSearchParams(search);
  const root = params.get("from") === "catalog" ? "/catalog" : "/";
  const filters = parseFilterSearchParams(params);
  return { root, filters };
}

export function CurationReturnLink() {
  const { root, filters } = useCurationNavigation();
  const query = serializeFilterSearchParams(filters);
  return <Link className="text-sm text-secondary underline underline-offset-4 hover:text-accent" href={root + (query ? "?" + query : "") + "#daily-curations"}>← 返回每日漫游</Link>;
}

export function CurationTags({ tags }: { tags: readonly string[] }) {
  const { root, filters } = useCurationNavigation();
  return (
    <ul aria-label="主题标签" className="flex flex-wrap gap-2 text-sm text-secondary">
      {tags.map(tag => {
        const query = serializeFilterSearchParams({
          ...filters,
          selectedTags: [...filters.selectedTags, tag],
        });
        return (
          <li key={tag}>
            <Link href={`${root}?${query}#daily-curations`}
              className="inline-block rounded-full border border-border px-3 py-1 hover:border-accent hover:text-accent">
              {tag}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function CurationShareButton({ canonicalUrl }: { canonicalUrl: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setState("copied");
    } catch {
      setState("failed");
    }
  }
  return (
    <div className="min-w-0">
      <button type="button" onClick={copy} className="rounded-full border border-border bg-surface px-4 py-2 text-sm hover:border-accent">复制详情链接</button>
      <p role="status" className="mt-2 text-sm text-secondary">{state === "copied" ? "链接已复制" : state === "failed" ? "无法自动复制，请手动复制下方链接。" : ""}</p>
      {state === "failed" && <input aria-label="详情链接" readOnly value={canonicalUrl} onFocus={event => event.currentTarget.select()} className="mt-2 w-full rounded border border-border bg-surface p-2 text-sm" />}
    </div>
  );
}
