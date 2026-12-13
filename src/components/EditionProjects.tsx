"use client";

import { useState, useSyncExternalStore } from "react";
import { sameTag, uniqueTags } from "@/lib/search-query";
import Link from "next/link";
import ProductBookmarkButton from "./ProductBookmarkButton";
import ProjectMedia from "./ProjectMedia";
import { editionFilterQuery, filterProjectSummaries, projectPath, type ProjectRecord } from "@/lib/project-index";
import styles from "./gallery.module.css";

export type ProjectSummary = Pick<ProjectRecord, "slug" | "name" | "summary" | "tags" | "award" | "preview" | "youtubeDemoId" | "demoUrl"> & {
  legacyProductId?: string;
};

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

export default function EditionProjects({ editionId, projects, feed = false }: { editionId: string; projects: ProjectSummary[]; feed?: boolean }) {
  const params = new URLSearchParams(useSyncExternalStore(subscribe, readSearch, noSearch));
  const [showAllTags, setShowAllTags] = useState(false);
  const query = (params.get("q") || "").slice(0, 100);
  const hasAwards = projects.some(project => !!project.award && !project.legacyProductId);
  const awards = hasAwards && params.get("award") === "1";
  const counts = new Map<string, number>();
  for (const project of projects) {
    for (const tag of project.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  const tags = [...counts.keys()].sort((a, b) => counts.get(b)! - counts.get(a)!);
  const selected = uniqueTags(params.getAll("tag")).flatMap(value => {
    const tag = tags.find(label => sameTag(label, value));
    return tag ? [tag] : [];
  });
  const displayedTags = showAllTags ? tags : tags.filter((value, i) => i < 4 || selected.includes(value));
  const change = (q: string, topics: string[], winners: boolean) => {
    const state = editionFilterQuery(q, topics, winners);
    window.history.replaceState(null, "", window.location.pathname + (state ? "?" + state : ""));
    window.dispatchEvent(new Event(FILTERS_EVENT));
  };
  const toggleTag = (tag: string) => {
    const next = selected.includes(tag) ? selected.filter(value => value !== tag) : [...selected, tag];
    change(query, next, awards);
  };
  const reset = () => change("", [], false);
  const visible = filterProjectSummaries(projects, query, selected, awards);
  const returnState = editionFilterQuery(query, selected, awards);

  return <section aria-labelledby="edition-projects" className={styles.gallery}>
    <div className={styles.galleryBar}>
      <div className={styles.heading}>
        <h2 id="edition-projects" className="font-editorial">{feed ? "作品 Feed" : "本届作品"}</h2>
        <span role="status" className={styles.count} aria-label={`显示 ${visible.length} / 收录 ${projects.length} 件`}>
          <span aria-hidden="true">{visible.length} / {projects.length}</span>
          <span className="sr-only">显示 {visible.length} / 收录 {projects.length} 件</span>
        </span>
      </div>
      <div className={styles.tools}>
        <label className={styles.search}>
          <span aria-hidden="true" className={styles.lens} />
          <input type="search" aria-label="搜索本届作品" placeholder="搜索本届作品" maxLength={100} value={query}
            onChange={e => change(e.target.value, selected, awards)} />
          {query && <button type="button" aria-label="清空作品搜索" onClick={() => change("", selected, awards)}>×</button>}
        </label>
        {hasAwards && <label className={styles.awards}>
          <input type="checkbox" checked={awards} aria-label="仅看已核实获奖" onChange={e => change(query, selected, e.target.checked)} />
          <span aria-hidden="true" className={styles.switchTrack} />仅看获奖
        </label>}
      </div>
    </div>
    <div role="group" aria-label="按标签筛选作品" className={styles.filters}>
      <button type="button" aria-pressed={selected.length === 0} onClick={() => change(query, [], awards)}>全部作品</button>
      {displayedTags.map(value => <button key={value} type="button" aria-pressed={selected.includes(value)} onClick={() => toggleTag(value)}>{value}</button>)}
      {tags.length > 4 && <button type="button" className={styles.more} aria-expanded={showAllTags} onClick={() => setShowAllTags(!showAllTags)}>{showAllTags ? "收起标签 −" : "更多标签 ＋"}</button>}
      {returnState && visible.length > 0 && <button type="button" onClick={reset}>清空筛选</button>}
    </div>

    {visible.length ? <ul className={styles.grid} data-mixed={visible.some(item => !item.preview && !item.youtubeDemoId)}>
      {visible.map((project, index) => {
        const key = project.legacyProductId ?? projectPath(editionId, project.slug);
        const path = project.legacyProductId ? "/products/" + key : key;
        const href = path + (returnState ? "?" + returnState : "");
        const hasMedia = Boolean(project.preview || project.youtubeDemoId);
        return <li key={project.slug} className={styles.work} data-media={hasMedia}>
          <article>
            {hasMedia && <ProjectMedia project={project} eager={index < 2} />}
            <div className={styles.caption}>
              <div>
                {project.award && <p className={styles.awardLine}>{project.award.label}</p>}
                <div className={styles.cardHeader}>
                  <h3 className="font-editorial"><Link href={href}>{project.name} <span aria-hidden="true" className={styles.openArrow}>↗</span></Link></h3>
                  <ProductBookmarkButton productId={key} productTitle={project.name} />
                </div>
              </div>
              <div>
                <p className={styles.abstract}>{project.summary}</p>
                {project.demoUrl && <a className={styles.demoLink} href={project.demoUrl} target="_blank" rel="noreferrer">看原始演示 ↗</a>}
                <div className={styles.keywords}>{project.tags.map(value =>
                  <button key={value} type="button" aria-pressed={selected.includes(value)} onClick={() => toggleTag(value)}>#{value}</button>
                )}</div>
              </div>
            </div>
          </article>
        </li>;
      })}
    </ul> : <div className={styles.empty}>没有符合条件的作品。<button type="button" onClick={reset}>清空筛选 ↗</button></div>}
  </section>;
}
