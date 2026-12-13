import { bookmarkId } from "./curation-targets";

export interface FolioEntry {
  id: string;
  savedAt: string | null;
  note: string;
  folders: string[];
  tags: string[];
}

export type FolioPatch = Partial<Pick<FolioEntry, "folders" | "tags" | "note">>;

export function newEntry(id: string, savedAt: string | null): FolioEntry {
  return { id, savedAt, note: "", folders: [], tags: [] };
}

function labels(input: unknown): string[] {
  if (!Array.isArray(input) || input.length > 50) throw new Error("每件收藏最多可设置 50 个分组和 50 个标签");
  const values = input.map(label => {
    if (typeof label !== "string" || !label.trim() || label.length > 60 || /[\r\n]/.test(label)) {
      throw new Error("分组和标签须为 1 至 60 个字符的单行文字");
    }
    return label.trim();
  });
  return [...new Set(values)];
}

function checkedEntry(item: unknown): FolioEntry {
  if (!item || typeof item !== "object" || !("id" in item) || typeof item.id !== "string" ||
      !("note" in item) || typeof item.note !== "string" || !("folders" in item) ||
      !("tags" in item) || !("savedAt" in item)) throw new Error("收藏条目格式错误");
  const { id, savedAt, note } = item;
  if (note.length > 2000) throw new Error("每件收藏的备注最多 2000 个字符");
  if (savedAt !== null && (typeof savedAt !== "string" || !Number.isFinite(Date.parse(savedAt)) ||
      new Date(savedAt).toISOString() !== savedAt)) throw new Error("收藏时间格式错误");
  return { id, savedAt, note, folders: labels(item.folders), tags: labels(item.tags) };
}

export function editEntry(entries: FolioEntry[], id: string, patch: FolioPatch) {
  if (!entries.some(entry => entry.id === id)) throw new Error("收藏已被移除");
  return entries.map(entry => entry.id === id ? checkedEntry({
    ...entry, ...patch, id, savedAt: entry.savedAt,
  }) : entry);
}

export function backupJson(entries: FolioEntry[]) {
  return JSON.stringify({ format: "sparkhub-folio", version: 1, entries });
}

export function readEntries(snapshot: string, validIds: ReadonlySet<string>, importing = false): FolioEntry[] {
  let data: unknown;
  try {
    data = JSON.parse(snapshot);
  } catch {
    throw new Error("无法读取 JSON 备份");
  }
  const legacy = Array.isArray(data);
  const rows = legacy ? data : data && typeof data === "object" &&
    "format" in data && data.format === "sparkhub-folio" && "version" in data && data.version === 1 &&
    "entries" in data ? data.entries : null;
  if (!Array.isArray(rows)) throw new Error("备份格式或版本不受支持");
  const entries = new Map<string, FolioEntry>();
  for (const row of rows) {
    const value = legacy ? row : row?.id;
    if (typeof value !== "string" || !validIds.has(value)) {
      if (importing) throw new Error("备份中有无法识别的馆藏，已保留原有收藏");
      continue;
    }
    const id = validIds.has(bookmarkId(value)) ? bookmarkId(value) : value;
    if (entries.has(id)) {
      if (!legacy && importing) throw new Error("备份含重复作品，请核对后再导入");
      continue;
    }
    entries.set(id, legacy ? newEntry(id, null) : { ...checkedEntry(row), id });
  }
  return [...entries.values()].sort((a, b) => (b.savedAt ?? "").localeCompare(a.savedAt ?? ""));
}
