"use client";

import Link from "next/link";
import { useProjectDirectory } from "@/lib/useProjectDirectory";
import Modal from "./Modal";
import { useMemo, useState } from "react";
import { getFolioItems } from "@/lib/folio";
import { useCuratorialFolio } from "@/lib/useCuratorialFolio";
import FolioEntryDetails from "./FolioEntryDetails";
import FolioTransfers from "./FolioTransfers";

interface CuratorialFolioModalProps {
  isOpen: boolean;
  onClose: () => void;
  likedIds: string[];
  onToggleLike: (id: string) => void;
  onClearAll: () => void;
  onSelectTag?: (tag: string) => void;
}

export default function CuratorialFolioModal({
  isOpen,
  onClose,
  likedIds,
  onToggleLike,
  onClearAll,
  onSelectTag,
}: CuratorialFolioModalProps) {
  const { entries, updateEntry, exportBackup, importBackup, memoryOnly } = useCuratorialFolio();
  const [filterType, setFilterType] = useState("all");
  const [folder, setFolder] = useState("");
  const [tag, setTag] = useState("");
  const [revision, setRevision] = useState(0);

  function resetFilters() {
    setFilterType("all");
    setFolder("");
    setTag("");
  }

  const needsProjects = likedIds.some(id => id.startsWith("/hackathons/"));
  const directory = useProjectDirectory(needsProjects);
  const waitingForProjects = needsProjects && !directory.projects;

  // The catalog groups items by wing. Use the saved order for browsing and export.
  const saved = useMemo(() => {
    const items = new Map(getFolioItems(likedIds, directory.projects).map(item => [item.id, item]));
    return entries.flatMap(entry => {
      const item = items.get(entry.id);
      return item ? [{ item, entry }] : [];
    });
  }, [entries, likedIds, directory.projects]);

  const folders = [...new Set(entries.flatMap(entry => entry.folders))];
  const tags = [...new Set(entries.flatMap(entry => entry.tags))];
  const activeFolder = folders.includes(folder) ? folder : "";
  const activeTag = tags.includes(tag) ? tag : "";
  const displayedItems = saved.filter(({ item, entry }) =>
    (filterType === "all" || filterType === item.type) &&
    (!activeFolder || entry.folders.includes(activeFolder)) &&
    (!activeTag || entry.tags.includes(activeTag))
  );

  if (!isOpen) return null;

  return (
    <Modal open={isOpen} onClose={onClose} labelledBy="folio-title">
      <div
        className="bg-surface border border-dark/30 rounded-3xl max-w-4xl w-full min-w-0 max-h-full flex flex-col overflow-hidden shadow-[0_24px_70px_rgba(20,19,18,0.35)] art-frame"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex shrink-0 flex-wrap items-center justify-between gap-2 px-3 py-3 sm:px-6 sm:py-4 border-b border-border bg-bg-light/90">
          <div className="space-y-1 pr-10 sm:pr-0">
            <div className="flex items-center gap-2 text-xs font-mono-meta text-secondary">
              <span className="w-2 h-2 rounded-full bg-accent" />
              <span className="hidden sm:inline">PERSONAL CURATORIAL FOLIO · </span>
              <span>我的典藏画夹 [{likedIds.length}]</span>
            </div>
            <h3 id="folio-title" className="font-editorial text-lg sm:text-2xl font-bold text-dark">
              已收藏的灵感与造物
            </h3>
          </div>
          <div className="sm:mr-10">
            <FolioTransfers
              allSavedItems={waitingForProjects ? [] : saved.map(({ item }) => item)}
              entries={entries}
              exportBackup={exportBackup}
              importBackup={json => {
                importBackup(json);
                resetFilters();
                // Discard open drafts even if the restored backup contains the same IDs.
                setRevision(value => value + 1);
              }}
            />
          </div>
          <button type="button" onClick={onClose} aria-label="关闭画夹"
            className="absolute right-3 top-3 sm:top-1/2 sm:-translate-y-1/2 sm:right-5 w-8 h-8 rounded-full border border-border flex items-center justify-center text-secondary hover:text-dark hover:border-dark text-xs cursor-pointer">
            ✕
          </button>
        </div>

        <div className="min-h-0 overflow-y-auto overscroll-contain">
          <div className="flex items-center justify-between px-3 sm:px-6 py-2 border-b border-border/80 text-xs">
            <div className="flex min-w-0 items-center gap-2 overflow-x-auto py-1">
              {[
                { id: "all", label: "全部", count: saved.length },
                {
                  id: "featured",
                  label: "常设馆藏",
                  count: saved.filter(({ item }) => item.type === "featured").length,
                },
                {
                  id: "daily",
                  label: "每日漫游",
                  count: saved.filter(({ item }) => item.type === "daily").length,
                },
                {
                  id: "hackathon",
                  label: "极客黑客松",
                  count: saved.filter(({ item }) => item.type === "hackathon").length,
                },
                {
                  id: "ai",
                  label: "AI 特展",
                  count: saved.filter(({ item }) => item.type === "ai").length,
                },
                {
                  id: "source",
                  label: "灵感信源",
                  count: saved.filter(({ item }) => item.type === "source").length,
                },
              ].map((tab) => {
                const active = filterType === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilterType(tab.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? "bg-dark text-surface border-dark"
                        : "bg-bg-light text-secondary border-border hover:border-dark/30"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="text-[10px] font-mono-meta opacity-70">
                      [{tab.count}]
                    </span>
                  </button>
                );
              })}
            </div>

            {entries.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("确定清空全部收藏、个人备注、收藏夹和标签吗？")) {
                    onClearAll();
                    resetFilters();
                  }
                }}
                className="text-[11px] font-mono-meta text-muted hover:text-accent cursor-pointer transition-colors shrink-0 ml-2"
              >
                清空典藏
              </button>
            )}
          </div>
          <div className="p-3 sm:px-6 sm:py-4 space-y-3">
            {entries.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-secondary">
                <span className="mr-auto">最近收藏 · {displayedItems.length} 件</span>
                {(folders.length > 0 || tags.length > 0) && (
                  <div className="grid w-full grid-cols-2 gap-2 sm:w-80">
                    <select value={activeFolder} onChange={event => setFolder(event.target.value)}
                      className="min-w-0 rounded-full border border-border bg-surface px-2 py-2" aria-label="按收藏夹筛选">
                      <option value="">全部收藏夹</option>
                      {folders.map(value => <option key={value} value={value}>{value}</option>)}
                    </select>
                    <select value={activeTag} onChange={event => setTag(event.target.value)}
                      className="min-w-0 rounded-full border border-border bg-surface px-2 py-2" aria-label="按个人标签筛选">
                      <option value="">全部个人标签</option>
                      {tags.map(value => <option key={value} value={value}>{value}</option>)}
                    </select>
                  </div>
                )}
                {(activeFolder || activeTag || filterType !== "all") && (
                  <button type="button" onClick={resetFilters} className="cursor-pointer py-1 underline">清除筛选</button>
                )}
                <datalist id="folio-folders">{folders.map(value => <option key={value} value={value} />)}</datalist>
                <datalist id="folio-tags">{tags.map(value => <option key={value} value={value} />)}</datalist>
              </div>
            )}
            {waitingForProjects && (
              directory.failed ? <button onClick={directory.retry}>作品索引加载失败，重试</button> : <p>正在加载已收藏作品…</p>
            )}
            {displayedItems.length === 0 && !waitingForProjects && entries.length > 0 ? (
              <p className="py-10 text-center text-sm text-secondary">没有符合筛选条件的收藏</p>
            ) : entries.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-12 h-12 rounded-full border border-dashed border-border mx-auto flex items-center justify-center text-muted font-editorial italic text-lg">
                  ❦
                </div>
                <p className="text-sm text-secondary font-medium">
                  策展夹内暂无已收藏的展品或文献
                </p>
                <p className="text-xs text-muted max-w-sm mx-auto">
                  点击展品卡片右下角的爱心图标或在详情灯箱中收藏，即可在此随时回顾并打包导出属于你的灵感笔记。
                </p>
              </div>
            ) : (
              displayedItems.map(({ item, entry }) => (
                <article
                  key={item.id}
                  aria-label={item.title}
                  className="group p-3 sm:p-5 rounded-2xl border border-border bg-bg-light/60 hover:border-dark/40 transition-colors [overflow-wrap:anywhere]"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono-meta text-muted">
                        <span className="px-2 py-0.5 rounded bg-bg-card text-dark font-medium border border-border/80">
                          {item.typeLabel}
                        </span>
                        <span>{item.catalogNo}</span>
                        <span>·</span>
                        <span className="text-secondary">{item.authorOrHost}</span>
                      </div>
                      <h4 className="font-editorial text-lg font-bold text-dark group-hover:text-accent transition-colors">
                        {item.title}
                      </h4>
                      <p className="text-xs text-secondary leading-relaxed line-clamp-2">
                        {item.summary}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {item.tags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => {
                              onSelectTag?.(tag);
                              onClose();
                            }}
                            className="text-[10px] font-mono-meta px-2 py-0.5 rounded bg-bg-card/75 text-secondary hover:bg-dark hover:text-surface transition-colors cursor-pointer"
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                      {item.detailPath && <Link className="text-sm underline" href={item.detailPath} onClick={onClose}>{item.type === "source" ? "网站详情" : "作品详情"} →</Link>}
                      {item.href && (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-border bg-surface hover:bg-dark hover:text-surface text-xs font-mono-meta text-dark transition-colors"
                        >
                          <span>访问原站</span>
                          <span>↗</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onToggleLike(item.id)}
                        className="px-2.5 py-1.5 rounded-full text-xs font-mono-meta text-muted hover:text-accent hover:bg-accent-light transition-colors cursor-pointer"
                        aria-label="从画夹移除"
                      >
                        取消收藏 ✕
                      </button>
                    </div>
                  </div>
                  <FolioEntryDetails key={revision} entry={entry} updateEntry={updateEntry} />
                </article>
              ))
            )}
          </div>
        </div>

        <div className="px-4 sm:px-6 py-3 border-t border-border bg-bg-light/80 flex shrink-0 flex-wrap gap-2 items-center justify-between text-xs text-secondary">
          {memoryOnly ? (
            <span role="alert" className="text-accent">无法写入本地存储，刷新后更改会丢失。请导出 JSON 备份。</span>
          ) : (
            <span>仅保存在此浏览器</span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="text-dark hover:text-accent underline underline-offset-4 cursor-pointer"
          >
            返回展馆浏览 →
          </button>
        </div>
      </div>
    </Modal>
  );
}
