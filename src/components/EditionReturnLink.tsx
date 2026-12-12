"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { editionFilterQuery, editionFeedPath, projectPath } from "@/lib/project-index";

const subscribe = (fn: () => void) => {
  window.addEventListener("popstate", fn);
  return () => window.removeEventListener("popstate", fn);
};

interface Props {
  editionId: string;
  backToResults?: boolean;
  project?: string;
  tag?: string;
  className?: string;
  children?: React.ReactNode;
}

export default function EditionReturnLink({
  editionId, backToResults, project, tag, className = "underline underline-offset-4", children = "← 返回赛事作品",
}: Props) {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  const state = new URLSearchParams(search);
  const from = state.get("from");
  if ((from === "catalog" || from === "home") && (backToResults || project)) {
    // Keep global filters separate from the edition's own q/tag/award controls.
    if (project) return <Link className={className} href={projectPath(editionId, project) + search}>{children}</Link>;
    const root = from === "catalog" ? "/catalog" : "/";
    const anchor = state.get("entry") === "daily" ? "#daily-curations" : "#hackathons";
    state.delete("from");
    state.delete("entry");
    const filters = state.toString();
    return <Link className={className} href={root + (filters ? "?" + filters : "") + anchor}>← 返回全馆检索</Link>;
  }
  const tags = state.getAll("tag");
  if (tag) tags.push(tag);
  const query = editionFilterQuery(state.get("q") || "", tags, state.get("award") === "1");
  const path = project ? projectPath(editionId, project) : editionFeedPath(editionId);
  return <Link className={className} href={path + (query ? "?" + query : "")}>{children}</Link>;
}
