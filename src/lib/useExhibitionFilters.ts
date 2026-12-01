"use client";

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { normalizeBuildQuery } from "./product-topics";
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
  const [searchQuery, setSearchQuery] = useState("");
  const [activeWing, setActiveWing] = useState<WingId>("all");
  const [viewMode, setViewMode] = useState<ViewDensityMode>("comfort");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const urlReadyRef = useRef(false);

  useEffect(() => {
    const syncFromUrl = () => {
      const next = parseFilterSearchParams(window.location.search);
      setSearchQuery(next.searchQuery);
      setActiveWing(next.activeWing);
      setFavoritesOnly(next.favoritesOnly);
      setViewMode(next.viewMode);
      setDailyCategory(next.dailyCategory);
      setActiveCategory(next.activeCategory);
      setHackathonPlatform(next.hackathonPlatform);
      setSourceSection(next.sourceSection);
    };

    if (window.location.search) {
      syncFromUrl();
    }

    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  useEffect(() => {
    if (!urlReadyRef.current) {
      urlReadyRef.current = true;
      return;
    }

    const searchStr = serializeFilterSearchParams({
      searchQuery,
      activeWing,
      favoritesOnly,
      viewMode,
      dailyCategory,
      activeCategory,
      hackathonPlatform,
      sourceSection,
    });
    const nextUrl = `${window.location.pathname}${
      searchStr ? `?${searchStr}` : ""
    }${window.location.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [
    searchQuery,
    activeWing,
    favoritesOnly,
    viewMode,
    dailyCategory,
    activeCategory,
    hackathonPlatform,
    sourceSection,
  ]);

  const deferredSearchQuery = useDeferredValue(searchQuery);
  const normalizedQuery = deferredSearchQuery.trim().toLowerCase();

  const searchingProjects = !!normalizedQuery || favoritesOnly;
  const directory = useProjectDirectory(searchingProjects);
  const matchingEditions = useMemo(() => {
    if (favoritesOnly) return [];
    return normalizedQuery ? matchEditionTitle(editions.searchable, normalizedQuery) : editions.featured;
  }, [editions, normalizedQuery, favoritesOnly]);
  const matchingProjects = useMemo(() => {
    if (!searchingProjects) return [];
    const terms = normalizeBuildQuery(normalizedQuery).split(/\s+/).filter(Boolean);
    return (directory.projects ?? []).filter(project => {
      const text = [project.name, ...project.tags, project.summary].join(" ").toLowerCase();
      return (!favoritesOnly || likedIds.includes(project.path)) && terms.every(term => text.includes(term));
    });
  }, [searchingProjects, normalizedQuery, favoritesOnly, likedIds, directory.projects]);

  const searchStats = useMemo<SearchTelemetryStats | null>(() => {
    if (!normalizedQuery) return null;

    const dailyCount = filterDailyCurations(
      normalizedQuery,
      dailyCategory,
      favoritesOnly,
      likedIds
    ).length;

    const featuredCount = filterFeaturedCards(
      normalizedQuery,
      activeCategory,
      favoritesOnly,
      likedIds
    ).length;

    const hackathonCount = matchingProjects.length + matchingEditions.length;

    const aiCount = filterAIContestCards(
      normalizedQuery,
      favoritesOnly,
      likedIds
    ).length;

    const sourceCount = filterSources(
      normalizedQuery,
      sourceSection,
      favoritesOnly,
      likedIds
    ).length;

    return {
      total: dailyCount + featuredCount + hackathonCount + aiCount + sourceCount,
      dailyCount,
      featuredCount,
      hackathonCount,
      aiCount,
      sourceCount,
    };
  }, [
    normalizedQuery,
    activeCategory,
    dailyCategory,
    matchingEditions,
    matchingProjects,
    sourceSection,
    favoritesOnly,
    likedIds,
  ]);

  const handleToggleTag = useCallback((tag: string) => {
    setSearchQuery((prev) =>
      prev.trim().toLowerCase() === tag.trim().toLowerCase() ? "" : tag
    );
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
    searchStats,
    matchingEditions,
    matchingProjects,
    directory,
    handleToggleTag,
    handleHeaderNavigate,
  };
}
