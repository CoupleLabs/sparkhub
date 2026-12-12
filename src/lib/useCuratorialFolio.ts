"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { bookmarkId } from "./curation-targets";

const STORAGE_KEY = "sparkhub:curatorial-folio";
const CHANGE_EVENT = "sparkhub:folio-change";
let memorySnapshot = "[]";
let memoryOnly = false;

// Fail closed outside the root provider. Only the server builds the catalog ID list.
export const BookmarkIdsContext = createContext<ReadonlySet<string>>(new Set());

function getSnapshot() {
  if (memoryOnly) return memorySnapshot;
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return memorySnapshot;
  }
}

function getServerSnapshot() {
  return "[]";
}

export function parseFolioIds(snapshot: string, validIds: ReadonlySet<string>): string[] {
  try {
    const parsed: unknown = JSON.parse(snapshot);
    if (!Array.isArray(parsed)) return [];
    const ids = new Set<string>();
    for (const value of parsed) {
      if (typeof value !== "string" || !validIds.has(value)) continue;
      const canonical = bookmarkId(value);
      ids.add(validIds.has(canonical) ? canonical : value);
    }
    return [...ids];
  } catch {
    return [];
  }
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function save(ids: string[]) {
  memorySnapshot = JSON.stringify(ids);
  try {
    if (ids.length) window.localStorage.setItem(STORAGE_KEY, memorySnapshot);
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Keep the current session usable when browser storage is unavailable.
    memoryOnly = true;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useCuratorialFolio() {
  // The server and initial hydration render both start empty. React reads the
  // browser snapshot after hydration, without replacing the server-rendered tree.
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const validIds = useContext(BookmarkIdsContext);
  const likedIds = useMemo(() => parseFolioIds(snapshot, validIds), [snapshot, validIds]);

  return {
    likedIds,
    toggleLike(value: string) {
      const id = bookmarkId(value);
      if (!validIds.has(id)) return;
      const current = parseFolioIds(getSnapshot(), validIds);
      save(
        current.includes(id)
          ? current.filter((value) => value !== id)
          : [...current, id]
      );
    },
    clearLikes() {
      save([]);
    },
  };
}
