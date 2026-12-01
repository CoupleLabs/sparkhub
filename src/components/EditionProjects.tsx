"use client";

import { useSyncExternalStore } from "react";
import ProductBookmarkButton from "./ProductBookmarkButton";
import Link from "next/link";
import { editionFilterQuery, filterProjectSummaries, projectPath, type ProjectRecord } from "@/lib/project-index";

type ProjectSummary = Omit<ProjectRecord, "takeaway" | "sourceUrl" | "preview" | "demoUrl">;

const FILTERS_EVENT = "sparkhub:project-filters";
function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(FILTERS_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(FILTERS_EVENT, onChange);
  };
}
const readSearch = () => window.location.search;
const noSearch = () => "";

export default function EditionProjects({ editionId, projects }: { editionId: string; projects: ProjectSummary[] }) {
  const search = useSyncExternalStore(subscribe, readSearch, noSearch);
  const params = new URLSearchParams(search);
  const query = (params.get("q") || "").slice(0, 100);
  const tag = (params.get("tag") || "").slice(0, 40);
  const hasAwards = projects.some(project => !!project.award);
  const awards = hasAwards && params.get("award") === "1";
  const tags = [...new Set(projects.flatMap(project => project.tags))].sort((a, b) => a.localeCompare(b, "zh"));
  const change = (q: string, nextTag: string, winners: boolean) => {
    const state = editionFilterQuery(q, nextTag, winners);
    window.history.replaceState(null, "", window.location.pathname + (state ? "?" + state : ""));
    window.dispatchEvent(new Event(FILTERS_EVENT));
  };
  const validTag = tags.includes(tag) ? tag : "";
  const visible = filterProjectSummaries(projects, query, validTag, awards);
  const returnState = editionFilterQuery(query, validTag, awards);

  return (
    <section aria-labelledby="edition-projects" className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="edition-projects" className="font-editorial text-2xl font-bold">本届作品</h2>
        <span role="status" className="text-sm text-secondary">显示 {visible.length} / 收录 {projects.length} 件</span>
      </div>
      <div className="grid gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-[2fr_1fr_auto] sm:items-end">
        <label className="grid gap-1 text-sm">搜索本届作品
          <input type="search" maxLength={100} value={query} placeholder="例如：语音交互、机器人" onChange={e => change(e.target.value, validTag, awards)} className="min-w-0 rounded-lg border border-border bg-bg-light px-3 py-2" />
        </label>
        <div className="grid gap-1 text-sm">
          <label htmlFor="edition-project-tag">标签</label>
          <select id="edition-project-tag" value={validTag} onChange={e => change(query, e.target.value, awards)} className="min-w-0 rounded-lg border border-border bg-bg-light px-3 py-2">
            <option value="">全部标签</option>
            {tags.map(value => <option key={value}>{value}</option>)}
          </select>
        </div>
        {hasAwards && <label className="flex items-center gap-2 text-sm sm:py-2"><input type="checkbox" checked={awards} onChange={e => change(query, validTag, e.target.checked)} /> 仅看已核实获奖</label>}
      </div>
      {visible.length ? <ul className="grid gap-4 md:grid-cols-2">
        {visible.map(project => <li key={project.slug} className="min-w-0 rounded-xl border border-border bg-surface p-5">
          {project.award && <p className="mb-1 text-xs font-semibold text-accent">{project.award.label}</p>}
          <h3 className="font-editorial text-xl font-bold">
            <Link className="underline-offset-4 hover:underline" href={projectPath(editionId, project.slug) + (returnState ? "?" + returnState : "")}>{project.name} <span aria-hidden="true">→</span></Link>
          </h3>
          <ProductBookmarkButton productId={projectPath(editionId, project.slug)} productTitle={project.name} />
          <p className="my-3 text-sm leading-relaxed text-secondary">{project.summary}</p>
          <div className="flex flex-wrap gap-2">{project.tags.map(value => <button key={value} type="button" aria-pressed={validTag === value} onClick={() => change(query, validTag === value ? "" : value, awards)} className={`rounded-full border border-border px-2 py-1 text-xs ${validTag === value ? "bg-dark text-surface" : "bg-bg-light"}`}>#{value}</button>)}</div>
        </li>)}
      </ul> : <p className="rounded-xl border border-border p-5 text-sm text-secondary">没有符合条件的作品。<button type="button" className="ml-2 underline" onClick={() => change("", "", false)}>清空筛选</button></p>}
    </section>
  );
}
