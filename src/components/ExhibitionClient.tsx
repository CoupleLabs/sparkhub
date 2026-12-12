"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { sourceProductDetailPath } from "@/lib/source-products";
import Link from "next/link";
import { findProductTopic, topicPath } from "@/lib/product-topics";
import dynamic from "next/dynamic";
import Header from "@/components/Header";
import CatalogIntro from "@/components/CatalogIntro";
import Hero from "@/components/Hero";
import QuickViewToolbar from "@/components/QuickViewToolbar";
import SearchTelemetryBar from "@/components/SearchTelemetryBar";
import CategoryBar from "@/components/CategoryBar";
import DailyCurationsSection from "@/components/DailyCurationsSection";
import FeaturedSection from "@/components/FeaturedSection";
import HackathonSection from "@/components/HackathonSection";
import AIContestSection from "@/components/AIContestSection";
import SourceAtlasSection from "@/components/SourceAtlasSection";
import {
  aiContestToDossier,
  dailyToDossier,
  DossierInspectItem,
  pickRandomDossier,
} from "@/lib/dossier";
import { curationDetailPath } from "@/lib/curation-details";
import { bookmarkId, linkedCurationPath } from "@/lib/curation-targets";
import type { ViewDensityMode, WingId } from "@/lib/filters";
import { useCuratorialFolio } from "@/lib/useCuratorialFolio";
import { useExhibitionFilters } from "@/lib/useExhibitionFilters";

import { homeCompetitionEditions, type ProjectEditionSummary } from "@/lib/project-index";

const CuratorialFolioModal = dynamic(
  () => import("@/components/CuratorialFolioModal")
);
const CurationDossierModal = dynamic(
  () => import("@/components/CurationDossierModal")
);

export type { WingId, ViewDensityMode };

export default function ExhibitionClient({
  children,
  indexedEditions,
  competitionYear,
  catalogView = false,
}: {
  children?: React.ReactNode;
  indexedEditions: ProjectEditionSummary[];
  competitionYear: number;
  catalogView?: boolean;
}) {
  const router = useRouter();
  const editions = useMemo(() => homeCompetitionEditions(indexedEditions, competitionYear), [indexedEditions, competitionYear]);
  const [folioOpen, setFolioOpen] = useState(false);
  const [inspectingDossier, setInspectingDossier] =
    useState<DossierInspectItem | null>(null);

  const {
    likedIds,
    toggleLike: handleToggleLike,
    clearLikes: handleClearAllLikes,
  } = useCuratorialFolio();

  const {
    activeCategory,
    setActiveCategory,
    dailyCategory,
    filterQuery,
    setDailyCategory,
    sourceSection,
    setSourceSection,
    searchQuery,
    deferredSearchQuery,
    setSearchQuery,
    activeWing,
    setActiveWing,
    viewMode,
    setViewMode,
    favoritesOnly,
    setFavoritesOnly,
    directory,
    matchingEditions,
    matchingProjects,
    searchStats,
    searching,
    selectedTags,
    resetSearch,
    handleToggleTag,
    handleHeaderNavigate,
  } = useExhibitionFilters(likedIds, editions);

  const curationQuery = [catalogView ? "from=catalog" : "", filterQuery].filter(Boolean).join("&");
  const projectQuery = [filterQuery, catalogView ? "from=catalog" : "from=home"].filter(Boolean).join("&");
  const topic = findProductTopic(deferredSearchQuery);
  function openSearchTopic() {
    const match = findProductTopic(searchQuery);
    if (match) router.push(topicPath(match.id));
  }

  return (
    <>
      <Header
        searchQuery={searchQuery}
        onSubmitSearch={openSearchTopic}
        onSearchChange={setSearchQuery}
        savedCount={likedIds.length}
        onOpenFolio={() => setFolioOpen(true)}
        onRandomSerendipity={() => {
          const item = pickRandomDossier();
          const path = curationDetailPath(item.id) ?? linkedCurationPath(item.id) ?? sourceProductDetailPath(item.id);
          if (path) router.push(path);
          else setInspectingDossier(item);
        }}
        onNavigateSection={handleHeaderNavigate}
        activeWing={activeWing}
      />

      <main className="flex-1">
        {catalogView ? (
          <CatalogIntro
            filterQuery={filterQuery}
            selectedTags={selectedTags}
            onSelectTag={handleToggleTag}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        ) : (
          <Hero
            selectedTags={selectedTags}
            onSelectTag={handleToggleTag}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSubmitSearch={openSearchTopic}
          />
        )}

        {topic && !favoritesOnly && (activeWing === "all" || activeWing === "daily-curations") && <div className="mx-auto max-w-[1440px] px-6 pb-5 lg:px-12">
          <Link href={topicPath(topic.id)} className="block rounded-2xl bg-darkroom p-5 text-darkroom-fg hover:underline">
            <strong className="font-editorial text-2xl">{topic.title} · 查看产品对比 →</strong>
            <span className="mt-1 block text-sm text-white/75">{topic.question}</span>
          </Link>
        </div>}

        <QuickViewToolbar
          activeWing={activeWing}
          stats={searchStats}
          onSelectWing={setActiveWing}
          favoritesOnly={favoritesOnly}
          onToggleFavoritesOnly={() => setFavoritesOnly((prev) => !prev)}
          savedCount={likedIds.length}
          viewMode={viewMode}
          onChangeViewMode={setViewMode}
        />

        {searching && (
          <SearchTelemetryBar
            selectedTags={selectedTags}
            searchQuery={deferredSearchQuery}
            stats={searchStats}
            projectsPending={!directory.projects}
            onNavigateSection={handleHeaderNavigate}
            onResetSearch={resetSearch}
            onRemoveTag={handleToggleTag}
          />
        )}

        {(activeWing === "all" || activeWing === "daily-curations") && (
          <DailyCurationsSection
            curationQuery={curationQuery}
            selectedTab={dailyCategory}
            onSelectTab={setDailyCategory}
            selectedTags={selectedTags}
            searchQuery={deferredSearchQuery}
            onSelectTag={handleToggleTag}
            likedIds={likedIds}
            onToggleLike={handleToggleLike}
            onInspectDossier={(item) =>
              setInspectingDossier(dailyToDossier(item))
            }
            viewMode={viewMode}
            favoritesOnly={favoritesOnly}
            forceExpanded={activeWing === "daily-curations"}
          />
        )}

        {(activeWing === "all" || activeWing === "featured") && (
          <>
            <CategoryBar
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              selectedTags={selectedTags}
              searchQuery={deferredSearchQuery}
              favoritesOnly={favoritesOnly}
              likedIds={likedIds}
            />

            <FeaturedSection
              activeCategory={activeCategory}
              selectedTags={selectedTags}
              searchQuery={deferredSearchQuery}
              onSelectTag={handleToggleTag}
              likedIds={likedIds}
              onToggleLike={handleToggleLike}
              viewMode={viewMode}
              favoritesOnly={favoritesOnly}
              forceExpanded={activeWing === "featured"}
            />
          </>
        )}

        {(activeWing === "all" || activeWing === "hackathons") && (
          <HackathonSection
            viewMode={viewMode}
            projectQuery={projectQuery}
            projects={matchingProjects} directory={directory} editions={matchingEditions}
            recent={editions.showingRecent} year={competitionYear}
            selectedTags={selectedTags}
            onSelectTag={handleToggleTag}
            searchQuery={deferredSearchQuery} favoritesOnly={favoritesOnly}
          />
        )}

        {(activeWing === "all" || activeWing === "ai-contests") && (
          <AIContestSection
            selectedTags={selectedTags}
            searchQuery={deferredSearchQuery}
            onSelectTag={handleToggleTag}
            likedIds={likedIds}
            onToggleLike={handleToggleLike}
            onInspectDossier={(item) =>
              setInspectingDossier(aiContestToDossier(item))
            }
            viewMode={viewMode}
            favoritesOnly={favoritesOnly}
          />
        )}

        {(activeWing === "all" || activeWing === "sources") && (
          <SourceAtlasSection
            selectedSection={sourceSection}
            onSelectSection={setSourceSection}
            selectedTags={selectedTags}
            searchQuery={deferredSearchQuery}
            onSelectTag={handleToggleTag}
            likedIds={likedIds}
            onToggleLike={handleToggleLike}
            viewMode={viewMode}
            favoritesOnly={favoritesOnly}
            forceExpanded={activeWing === "sources"}
          />
        )}
      </main>

      {folioOpen && (
        <CuratorialFolioModal
          isOpen={folioOpen}
          onClose={() => setFolioOpen(false)}
          likedIds={likedIds}
          onToggleLike={handleToggleLike}
          onClearAll={handleClearAllLikes}
          onSelectTag={handleToggleTag}
        />
      )}

      {inspectingDossier && (
        <CurationDossierModal
          key={inspectingDossier.id}
          item={inspectingDossier}
          onClose={() => setInspectingDossier(null)}
          liked={likedIds.includes(bookmarkId(inspectingDossier.id))}
          onToggleLike={(id) => handleToggleLike(id)}
          onSelectTag={handleToggleTag}
        />
      )}

      {children}
    </>
  );
}
