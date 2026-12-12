import { useRef, useState } from "react";
import type { FolioEntry, FolioPatch } from "@/lib/folio-state";
import { captureFields } from "@/lib/sources";

interface EntryProps {
  entry: FolioEntry;
  updateEntry: (id: string, patch: FolioPatch) => void;
}

const fieldStyle = "w-full min-w-0 rounded-xl border border-border bg-surface px-3 py-2 text-base sm:text-sm text-dark focus:border-accent";
const chipStyle = "rounded-lg px-2 py-1 text-xs [overflow-wrap:anywhere]";

function addLabel(values: string[], input: string) {
  const label = input.trim();
  return !label || values.includes(label) ? values : [...values, label];
}

function LabelEditor({ name, label, values, onChange }: {
  name: "folders" | "tags";
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  function add() {
    if (!input.current) return;
    onChange(addLabel(values, input.current.value));
    input.current.value = "";
    input.current.focus();
  }

  return (
    <div className="min-w-0 space-y-1.5">
      <div className="flex items-end gap-2">
        <label className="min-w-0 flex-1">
          {label}
          <input
            name={name}
            ref={input}
            list={`folio-${name}`}
            placeholder="输入或选择已有名称"
            maxLength={60}
            className={`mt-1 ${fieldStyle}`}
            onKeyDown={event => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                event.preventDefault();
                add();
              }
            }}
          />
        </label>
        <button type="button" onClick={add} aria-label={`添加${label}`}
          className="cursor-pointer rounded-full border border-border bg-surface px-3 py-2.5 hover:border-dark">
          添加
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {values.map(value => (
          <button key={value} type="button"
            aria-label={name === "folders" ? `从收藏夹「${value}」移除` : `移除个人标签「${value}」`}
            onClick={() => onChange(values.filter(other => other !== value))}
            className={`${chipStyle} cursor-pointer bg-bg-card py-1.5 hover:bg-accent-light hover:text-accent`}>
            {value} ×
          </button>
        ))}
      </div>
    </div>
  );
}

function EntryEditor({ entry, updateEntry, onClose }: EntryProps & { onClose: () => void }) {
  const [folders, setFolders] = useState(entry.folders);
  const [tags, setTags] = useState(entry.tags);
  const [error, setError] = useState("");

  return (
    <form className="space-y-3 text-xs text-secondary" onSubmit={event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      try {
        // Include the last typed label even when the user saves without pressing Add.
        updateEntry(entry.id, {
          note: String(data.get("note")).trim(),
          folders: addLabel(folders, String(data.get("folders"))),
          tags: addLabel(tags, String(data.get("tags"))),
        });
        onClose();
      } catch (error) {
        setError(error instanceof Error ? error.message : "保存失败，请重试。");
      }
    }}>
      <label className="block">
        个人备注
        <textarea autoFocus name="note" rows={3} maxLength={2000} defaultValue={entry.note} aria-describedby={`folio-hint-${entry.id}`}
          placeholder="这件收藏可以用在哪里？" className={`mt-1 block ${fieldStyle}`} />
      </label>
      <p id={`folio-hint-${entry.id}`} className="leading-relaxed">观察提示（可选） · {captureFields.join("、")}</p>
      <div className="grid gap-2 sm:grid-cols-2 sm:gap-4">
        <LabelEditor name="folders" label="项目收藏夹" values={folders} onChange={setFolders} />
        <LabelEditor name="tags" label="个人标签" values={tags} onChange={setTags} />
      </div>
      {error && <p role="alert" className="text-accent">{error}</p>}
      <div className="flex items-center justify-end gap-3">
        <button type="button" onClick={onClose} className="cursor-pointer px-2 py-2 hover:text-dark">取消</button>
        <button type="submit" className="cursor-pointer rounded-full bg-dark px-4 py-2 text-surface hover:bg-accent">保存整理</button>
      </div>
    </form>
  );
}

export default function FolioEntryDetails({ entry, updateEntry }: EntryProps) {
  const [editing, setEditing] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const hasDetails = entry.note || entry.folders.length || entry.tags.length;

  return (
    <div className="mt-3 space-y-2 border-t border-border/70 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-secondary">
        {entry.savedAt ? (
          <time dateTime={entry.savedAt}>
            收藏于 {new Date(entry.savedAt).toLocaleString("zh-CN", { dateStyle: "medium", timeStyle: "short" })}
          </time>
        ) : <span>收藏时间未记录</span>}
        <button type="button" ref={toggle} aria-expanded={editing} onClick={() => setEditing(!editing)}
          className="cursor-pointer rounded-full bg-accent-light px-3 py-2 font-medium text-accent hover:bg-dark hover:text-surface">
          {editing ? "取消编辑" : hasDetails ? "编辑备注与分组" : "＋ 备注与分组"}
        </button>
      </div>
      {editing ? (
        <EntryEditor entry={entry} updateEntry={updateEntry} onClose={() => {
          setEditing(false);
          toggle.current?.focus();
        }} />
      ) : (
        <>
          {entry.note && (
            <p className="whitespace-pre-wrap border-l-2 border-accent pl-3 text-sm leading-relaxed">
              <span className="mr-2 text-xs text-secondary">个人备注</span>{entry.note}
            </p>
          )}
          {(entry.folders.length > 0 || entry.tags.length > 0) && (
            <div className="flex flex-wrap gap-1.5">
              {entry.folders.map(folder => <span key={folder} className={`${chipStyle} bg-green-light text-green`}>收藏夹 · {folder}</span>)}
              {entry.tags.map(tag => <span key={tag} className={`${chipStyle} bg-purple-light text-purple`}>个人 · #{tag}</span>)}
            </div>
          )}
        </>
      )}
    </div>
  );
}
