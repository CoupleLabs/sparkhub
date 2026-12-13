"use client";

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import { hasTag, matchesKeywords, matchesTags, sameTag } from "./search-query";
import { CurationCategory } from "./data";
import { useProjectDirectory } from "./useProjectDirectory";
import { matchEditionTitle, type homeCompetitionEditions } from "./project-index";
import { PlatformCategory } from "./hackathons";
import {
  filterAIContestCards,
  filterDailyCurations,
  filterFeaturedCards,
  filterSources,
  parseFilterSearchParams,
  serializeFilterSearchParams,
  SourceFilter,
  ViewDensityMode,
  WingId,
} from "./filters";

export interface SearchTelemetryStats {
  total: number;
  dailyCount: number;
  featuredCount: number;
  hackathonCount: number;
  aiCount: number;
  sourceCount: number;
}

export function useExhibitionFilters(likedIds: string[], editions: ReturnType<typeof homeCompetitionEditions>) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [dailyCategory, setDailyCategory] = useState<CurationCategory>("all");
  const [hackathonPlatform, setHackathonPlatform] =
    useState<PlatformCategory>("all");
  const [sourceSection, setSourceSection] = useState<SourceFilter>("all");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeWing, setActiveWing] = useState<WingId>("all");
  const [viewMode, setViewMode] = useState<ViewDensityMode>("comfort");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [urlReady, setUrlReady] = useState(false);

  useEffect(() => {
    const syncFromUrl = () => {
      const next = parseFilterSearchParams(window.location.search);
      setSearchQuery(next.searchQuery);
      setSelectedTags(next.selectedTags);
      setActiveWing(next.activeWing);
      setFavoritesOnly(next.favoritesOnly);
      setViewMode(next.viewMode);
      setDailyCategory(next.dailyCategory);
      setActiveCategory(next.activeCategory);
      setHackathonPlatform(next.hackathonPlatform);
      setSourceSection(next.sourceSection);
      setUrlReady(true);
    };

    syncFromUrl();

    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  const filterQuery = serializeFilterSearchParams({
    searchQuery,
    selectedTags,
    activeWing,
    favoritesOnly,
    viewMode,
    dailyCategory,
    activeCategory,
    hackathonPlatform,
    sourceSection,
  });

  useEffect(() => {
    if (!urlReady) return;
    const nextUrl = `${window.location.pathname}${
      filterQuery ? `?${filterQuery}` : ""
    }${window.location.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [urlReady, filterQuery]);

  const deferredSearchQuery = useDeferredValue(searchQuery);
  const searching = Boolean(deferredSearchQuery.trim() || selectedTags.length);
  const searchingProjects = searching || favoritesOnly;
  const browsingProjects = viewMode === "gallery" && (activeWing === "all" || activeWing === "hackathons");
  const directory = useProjectDirectory(searchingProjects || browsingProjects);
  const matchingEditions = useMemo(() => {
    // Edition headings have no project tags or bookmarks.
    if (favoritesOnly || selectedTags.length) return [];
    return searching
      ? matchEditionTitle(editions.searchable, deferredSearchQuery)
      : editions.featured;
  }, [editions, searching, deferredSearchQuery, selectedTags, favoritesOnly]);
  const matchingProjects = useMemo(() => {
    if (!searchingProjects) return browsingProjects ? directory.projects ?? [] : [];
    return (directory.projects ?? []).filter(project =>
      (!favoritesOnly || likedIds.includes(project.path)) &&
      matchesTags(selectedTags, project.tags) &&
      matchesKeywords(deferredSearchQuery, [project.name, ...project.tags, project.summary])
    );
  }, [searchingProjects, browsingProjects, deferredSearchQuery, selectedTags, favoritesOnly, likedIds, directory.projects]);

  const searchStats = useMemo<SearchTelemetryStats>(() => {
    const filters = [favoritesOnly, likedIds, selectedTags] as const;
    const dailyCount = filterDailyCurations(deferredSearchQuery, dailyCategory, ...filters).length;
    const featuredCount = filterFeaturedCards(deferredSearchQuery, activeCategory, ...filters).length;
    const hackathonCount = matchingProjects.length + matchingEditions.length;
    const aiCount = filterAIContestCards(deferredSearchQuery, ...filters).length;
    const sourceCount = filterSources(deferredSearchQuery, sourceSection, ...filters).length;
    return {
      total: dailyCount + featuredCount + hackathonCount + aiCount + sourceCount,
      dailyCount,
      featuredCount,
      hackathonCount,
      aiCount,
      sourceCount,
    };
  }, [
    deferredSearchQuery,
    selectedTags,
    activeCategory,
    dailyCategory,
    matchingEditions,
    matchingProjects,
    sourceSection,
    favoritesOnly,
    likedIds,
  ]);

  const handleToggleTag = useCallback((tag: string) => {
    setSelectedTags(tags => hasTag(tags, tag)
      ? tags.filter(value => !sameTag(value, tag))
      : [...tags, tag]
    );
  }, []);

  const resetSearch = useCallback(() => {
    setSearchQuery("");
    setSelectedTags([]);
  }, []);

  const handleHeaderNavigate = useCallback(
    (sectionId: string) => {
      if (
        sectionId !== "top" &&
        activeWing !== "all" &&
        activeWing !== sectionId
      ) {
        setActiveWing("all");
        requestAnimationFrame(() => {
          document
            .getElementById(sectionId)
            ?.scrollIntoView({ behavior: "smooth" });
        });
      }
    },
    [activeWing]
  );

  return {
    activeCategory,
    setActiveCategory,
    dailyCategory,
    setDailyCategory,
    hackathonPlatform,
    setHackathonPlatform,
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
    searching,
    filterQuery,
    selectedTags,
    resetSearch,
    searchStats,
    matchingEditions,
    matchingProjects,
    directory,
    handleToggleTag,
    handleHeaderNavigate,
  };
}
