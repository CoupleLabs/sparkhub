"use client";

import { hasTag } from "@/lib/search-query";
import { curationDetailPath } from "@/lib/curation-details";
import { bookmarkId, linkedCurationPath } from "@/lib/curation-targets";
import { sourceProductDetailPath } from "@/lib/source-products";
import { useMemo, useState } from "react";
import { filterDailyCurations, type ViewDensityMode } from "@/lib/filters";
import GalleryCard, { GalleryPreview } from "./GalleryCard";
import ProductScreenshot, { screenPath } from "./ProductScreenshot";
import {
  CurationCategory,
  DailyCurationItem,
} from "@/lib/data";
import {
  BookmarkPillButton,
  EmptySectionState,
  SectionExpandToggle,
  TagChipButton,
} from "./CuratorialPrimitives";

const filterTabs: {
  id: CurationCategory;
  label: string;
  en: string;
}[] = [
  {
    id: "all",
    label: "全部漫游",
    en: "ALL DISPATCHES",
  },
  {
    id: "product",
    label: "新锐器物",
    en: "PRODUCTS",
  },
  {
    id: "event",
    label: "创意聚落",
    en: "EVENTS & HACKS",
  },
  {
    id: "website",
    label: "独立站点与文献",
    en: "WEBSITES & ESSAYS",
  },
];

const accentBadgeStyles: Record<DailyCurationItem["accent"], string> = {
  accent: "bg-accent-light text-accent border-accent/25",
  purple: "bg-purple-light text-purple border-purple/25",
  green: "bg-green-light text-green border-green/25",
  yellow: "bg-yellow-light text-yellow border-yellow/25",
};

const accentBorderHover: Record<DailyCurationItem["accent"], string> = {
  accent: "hover:border-accent/65",
  purple: "hover:border-purple/65",
  green: "hover:border-green/65",
  yellow: "hover:border-yellow/65",
};

const accentStripe: Record<DailyCurationItem["accent"], string> = {
  accent: "bg-accent",
  purple: "bg-purple",
  green: "bg-green",
  yellow: "bg-yellow",
};

interface DailyCurationsSectionProps {
  curationQuery?: string;
  selectedTab: CurationCategory;
  onSelectTab: (tab: CurationCategory) => void;
  searchQuery?: string;
  selectedTags: readonly string[];
  onSelectTag?: (tag: string) => void;
  likedIds?: string[];
  onToggleLike?: (id: string) => void;
  onInspectDossier?: (item: DailyCurationItem) => void;
  viewMode?: ViewDensityMode;
  favoritesOnly?: boolean;
  forceExpanded?: boolean;
}

const INITIAL_VISIBLE_COUNT = 6;

function mediaPriority(item: DailyCurationItem) {
  if (!("sourceId" in item)) return 0;
  return item.screenshot ? 2 : item.galleryUrl ? 1 : 0;
}

export default function DailyCurationsSection({
  curationQuery = "",
  selectedTab,
  onSelectTab,
  searchQuery = "",
  selectedTags,
  onSelectTag,
  likedIds = [],
  onToggleLike,
  onInspectDossier,
  viewMode = "comfort",
  favoritesOnly = false,
  forceExpanded = false,
}: DailyCurationsSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const allMatches = useMemo(
    () =>
      filterDailyCurations(searchQuery, "all", favoritesOnly, likedIds, selectedTags),
    [searchQuery, favoritesOnly, likedIds, selectedTags]
  );

  const itemsFor = (tab: CurationCategory) =>
    tab === "all" ? allMatches : allMatches.filter(item => item.category === tab);
  const filteredItems = itemsFor(selectedTab);
  const isGallery = viewMode === "gallery";
  const orderedItems = isGallery
    ? [...filteredItems].sort((a, b) => mediaPriority(b) - mediaPriority(a))
    : filteredItems;
  const searching = Boolean(searchQuery.trim() || selectedTags.length);

  const canCollapse =
    !forceExpanded &&
    selectedTab === "all" &&
    !searching &&
    !favoritesOnly &&
    filteredItems.length > INITIAL_VISIBLE_COUNT;

  const visibleItems =
    canCollapse && !isExpanded
      ? orderedItems.slice(0, INITIAL_VISIBLE_COUNT)
      : orderedItems;

  const isCompact = viewMode === "compact";
  const projectParams = new URLSearchParams(curationQuery);
  if (!projectParams.has("from")) projectParams.set("from", "home");
  projectParams.set("entry", "daily");

  return (
    <section
      id="daily-curations"
      className="border-b border-border bg-bg-card/50 px-6 lg:px-12 py-16"
    >
      <div className="max-w-[1440px] mx-auto">
        {/* Broadsheet Masthead Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-border">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-meta uppercase text-accent">
              <span className="px-2 py-0.5 rounded bg-accent-light border border-accent/25 font-semibold">
                WING I · 展馆一
              </span>
              <span>DAILY CURATORIAL BROADSHEET</span>
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-dark tracking-tight">
              每日灵感漫游志 ·{" "}
              <span className="italic font-normal text-secondary">
                Dispatches from the Web
              </span>
            </h2>
            <p className="text-sm text-secondary max-w-[720px] leading-relaxed">
              持续收录值得拆解的设计站点、交互案例和黑客松作品。活动在日期可核实时标明举办日；常青站点不标日期。
              {isGallery && "画廊优先展示有截图或官方图解的条目。"}
            </p>
          </div>

          {/* Category filter pills */}
          <div className="flex flex-wrap items-center gap-2">
            {filterTabs.map((tab) => {
              const active = selectedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectTab(tab.id)}
                  className={`inline-flex items-center gap-2 h-9 px-4 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                    active
                      ? "bg-dark text-surface border-dark shadow-sm"
                      : "bg-surface text-secondary border-border hover:border-dark/40 hover:text-dark"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] font-mono-meta ${
                      active ? "text-accent-light" : "text-muted"
                    }`}
                  >
                    {tab.en} [{itemsFor(tab.id).length}]
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Broadsheet Folio Grid */}
        {filteredItems.length === 0 ? (
          <EmptySectionState
            favoritesOnly={favoritesOnly}
            favoritesText="当前漫游志分栏中暂无已收藏的展品，点击卡片右上角「♡ 收藏」即可加入。"
            emptyText="暂无匹配的每日漫游文献，请尝试切换上方分栏或重置检索。"
            className="py-14 text-center text-sm text-muted bg-surface rounded-2xl border border-border mt-8"
          />
        ) : (
          <>
            <div
              className={`grid grid-cols-1 ${
                isGallery
                  ? "sm:grid-cols-2 xl:grid-cols-3 gap-5"
                  : isCompact
                  ? "md:grid-cols-2 lg:grid-cols-3 gap-4"
                  : "md:grid-cols-2 gap-6"
              } pt-8`}
            >
              {visibleItems.map((item, idx) => {
                const folioNumber = String(idx + 1).padStart(2, "0");
                const isLiked = likedIds.includes(bookmarkId(item.id));
                const curationPath = curationDetailPath(item.id);
                const linkedPath = linkedCurationPath(item.id);
                const archivePath = curationPath ? curationPath + (curationQuery ? "?" + curationQuery : "")
                  : linkedPath && bookmarkId(item.id) !== item.id ? linkedPath + "?" + projectParams
                  : linkedPath ?? sourceProductDetailPath(item.id);

                if (isGallery) {
                  const product = "sourceId" in item ? item : undefined;
                  const shot = product?.screenshot;
                  return (
                    <GalleryCard
                      key={item.id}
                      preview={shot && (
                        <GalleryPreview src={screenPath(shot.file)} title={product.name}
                          credit={shot.credit} source={shot.url} licenseUrl={shot.licenseUrl}>
                          <ProductScreenshot shot={shot} />
                        </GalleryPreview>
                      )}
                      accent={item.accent}
                      meta={item.categoryLabel + (item.eventDate ? " · " + item.eventDate : "")}
                      title={archivePath
                        ? <a href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${archivePath}`}>{item.title}</a>
                        : <button type="button" onClick={() => onInspectDossier?.(item)}>{item.title}</button>}
                      summary={item.summary}
                      bookmark={<BookmarkPillButton liked={isLiked} title={item.title} onToggle={() => onToggleLike?.(item.id)} variant="detail" />}
                      tags={item.tags}
                      selectedTags={selectedTags}
                      onSelectTag={onSelectTag}
                    >
                      {product?.galleryUrl && <a href={product.galleryUrl} target="_blank" rel="noreferrer">官方图解 ↗</a>}
                      <a href={item.href} target="_blank" rel="noreferrer">{product?.actionLabel ?? item.sourceName} ↗</a>
                      {searching && product?.reading && <a href={product.reading.url} target="_blank" rel="noreferrer">读原文 · {product.reading.title} ↗</a>}
                    </GalleryCard>
                  );
                }

                return (
                  <article
                    key={item.id}
                    className={`group relative flex flex-col justify-between bg-surface rounded-2xl border border-border overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_36px_rgba(20,19,18,0.08)] text-left ${accentBorderHover[item.accent]}`}
                  >
                    {/* Top pigment accent hairline */}
                    <div
                      className={`h-1 w-full ${accentStripe[item.accent]} opacity-75 group-hover:opacity-100 transition-opacity`}
                    />

                    <div
                      className={`${
                        isCompact ? "p-5 space-y-3" : "p-6 sm:p-7 space-y-4"
                      } flex-1 flex flex-col justify-between`}
                    >
                      <div className={isCompact ? "space-y-2.5" : "space-y-4"}>
                        {/* Top Folio Metadata Row */}
                        <div className="flex items-start justify-between gap-3 pb-3 border-b border-border/70">
                          <div className="flex items-center gap-3">
                            <span
                              className={`font-editorial italic ${
                                isCompact ? "text-2xl" : "text-3xl"
                              } font-bold text-dark/25 group-hover:text-accent transition-colors leading-none select-none`}
                            >
                              {folioNumber}
                            </span>
                            <div className="flex flex-col">
                              <span className="text-[10px] font-mono-meta text-muted">
                                {item.issueNo}
                              </span>
                              <span
                                className={`mt-1 self-start inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${accentBadgeStyles[item.accent]}`}
                              >
                                {item.categoryLabel}
                              </span>
                            </div>
                          </div>

                          <div className="relative z-10 flex items-center gap-2 shrink-0">
                            <BookmarkPillButton
                              liked={isLiked}
                              title={item.title}
                              onToggle={() => onToggleLike?.(item.id)}
                              variant="light"
                            />
                            <a
                              href={item.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-bg-light border border-border text-[10px] font-mono-meta text-secondary group-hover:bg-dark group-hover:text-surface group-hover:border-dark transition-colors"
                            >
                              <span>{item.sourceName}</span>
                              <span>↗</span>
                            </a>
                          </div>
                        </div>

                        {item.eventDate && (
                          <p className="text-xs font-mono-meta text-secondary">
                            举办日 <time dateTime={item.eventDate}>{item.eventDate}</time>
                          </p>
                        )}

                        {/* Title & Provenance */}
                        <div>
                          <h3
                            className={`font-editorial ${
                              isCompact
                                ? "text-lg"
                                : "text-xl sm:text-[22px]"
                            } font-bold text-dark group-hover:text-accent transition-colors leading-snug`}
                          >
                            {archivePath ? (
                              // Use a document navigation for static details, so a pending search-state update cannot cancel the click.
                              <a href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${archivePath}`} className="after:absolute after:inset-0 after:z-0 focus-visible:outline-2 focus-visible:outline-accent rounded-sm">{item.title}</a>
                            ) : (
                            <button
                              type="button"
                              onClick={() => onInspectDossier?.(item)}
                              className="text-left cursor-pointer after:absolute after:inset-0 after:z-0 focus-visible:outline-2 focus-visible:outline-accent rounded-sm"
                            >
                              {item.title}
                            </button>
                            )}
                          </h3>
                          <p className="text-[11px] font-mono-meta text-muted mt-1">
                            {item.creatorOrHost}
                          </p>
                        </div>

                        {/* Editorial Summary */}
                        <p
                          className={`text-sm text-secondary leading-[1.75] ${
                            isCompact ? "line-clamp-2 text-xs" : ""
                          }`}
                        >
                          {item.summary}
                        </p>

                        {searching && "sourceId" in item && item.reading && (
                          <a href={item.reading.url} target="_blank" rel="noreferrer" className="relative z-10 inline-block text-sm text-accent underline underline-offset-4">读原文 · {item.reading.title} ↗</a>
                        )}

                        {/* Curator's Critique Pull-Quote (Comfort mode only) */}
                        {!isCompact && (
                          <div className="relative pl-4 border-l-2 border-accent/60 bg-bg-light/90 py-2.5 pr-3.5 rounded-r-xl">
                            <p className="font-editorial italic text-[13px] text-dark/90 leading-relaxed">
                              <span className="font-mono-meta not-italic text-[10px] uppercase text-accent font-semibold mr-2">
                                策展手记
                              </span>
                              “{item.curatorNote}”
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Tags & Archival Link Footer */}
                      <div className="flex items-center justify-between pt-3.5 mt-3 border-t border-border/75">
                        <div className="relative z-10 flex flex-wrap gap-1.5">
                          {item.tags.map((tag) => (
                            <TagChipButton
                              key={tag}
                              tag={tag}
                              selected={hasTag(selectedTags, tag)}
                              onSelectTag={onSelectTag}
                              variant="card"
                            />
                          ))}
                        </div>
                        <span className="text-[11px] font-mono-meta text-dark group-hover:text-accent transition-colors shrink-0 ml-2">
                          详情 →
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {canCollapse && (
              <SectionExpandToggle
                expanded={isExpanded}
                onToggle={() => setIsExpanded((prev) => !prev)}
                collapseLabel="收起部分漫游志 ↑"
                expandLabel={`展开全部 ${filteredItems.length} 条漫游志 (还有 ${
                  filteredItems.length - INITIAL_VISIBLE_COUNT
                } 条) ↓`}
              />
            )}
          </>
        )}
      </div>
    </section>
  );
}
