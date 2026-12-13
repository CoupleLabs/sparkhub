"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import { bookmarkId } from "./curation-targets";
import { backupJson, editEntry, newEntry, readEntries, type FolioEntry, type FolioPatch } from "./folio-state";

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

function readStored(snapshot: string, validIds: ReadonlySet<string>) {
  try {
    return readEntries(snapshot, validIds);
  } catch {
    return [];
  }
}

export function parseFolioIds(snapshot: string, validIds: ReadonlySet<string>): string[] {
  return readStored(snapshot, validIds).map(entry => entry.id);
}

// Many cards subscribe to the same store. Parse a changed snapshot only once per provider.
const cached = new WeakMap<ReadonlySet<string>, { snapshot: string; entries: FolioEntry[]; likedIds: string[] }>();
function currentFolio(snapshot: string, validIds: ReadonlySet<string>) {
  const previous = cached.get(validIds);
  if (previous?.snapshot === snapshot) return previous;
  const entries = readStored(snapshot, validIds);
  const next = { snapshot, entries, likedIds: entries.map(item => item.id) };
  cached.set(validIds, next);
  return next;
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

function save(entries: FolioEntry[], importing = false) {
  // Keep untouched legacy entries in their original format until they acquire metadata.
  const snapshot = entries.every(e => !e.savedAt && !e.note && !e.tags.length && !e.folders.length)
    ? JSON.stringify(entries.map(item => item.id)) : backupJson(entries);
  if (!memoryOnly || importing) {
    try {
      if (entries.length) window.localStorage.setItem(STORAGE_KEY, snapshot);
      else window.localStorage.removeItem(STORAGE_KEY);
      memoryOnly = false;
    } catch {
      if (importing) throw new Error("浏览器无法写入备份，原有收藏未更改");
      memoryOnly = true;
    }
  }
  memorySnapshot = snapshot;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useCuratorialFolio() {
  // The server and initial hydration render both start empty. React reads the
  // browser snapshot after hydration, without replacing the server-rendered tree.
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const validIds = useContext(BookmarkIdsContext);
  const { likedIds, entries } = currentFolio(snapshot, validIds);
  const latest = () => currentFolio(getSnapshot(), validIds).entries;

  return {
    likedIds,
    entries,
    memoryOnly,
    updateEntry(id: string, patch: FolioPatch) {
      save(editEntry(latest(), bookmarkId(id), patch));
    },
    exportBackup() {
      return backupJson(latest());
    },
    importBackup(json: string) {
      save(readEntries(json, validIds, true), true);
    },
    toggleLike(value: string) {
      const id = bookmarkId(value);
      if (!validIds.has(id)) return;
      const current = latest();
      const entry = current.find(entry => entry.id === id);
      if (entry && (entry.note || entry.folders.length || entry.tags.length) &&
          !window.confirm("取消收藏将同时删除这件作品的个人备注、标签和全部收藏夹归属。确定继续吗？")) return;
      save(
        entry
          ? current.filter(entry => entry.id !== id)
          : [newEntry(id, new Date().toISOString()), ...current]
      );
    },
    clearLikes() {
      save([]);
    },
  };
}
