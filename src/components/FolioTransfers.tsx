import { useEffect, useRef, useState } from "react";
import { buildFolioMarkdown, type FolioItem } from "@/lib/folio";
import type { FolioEntry } from "@/lib/folio-state";

function download(content: string, filename: string, type: string) {
  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([content], { type }));
  try {
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

const buttonStyle = "rounded-full border border-border bg-surface px-2 sm:px-3 py-2 hover:border-dark cursor-pointer";

export default function FolioTransfers({ allSavedItems, entries, exportBackup, importBackup }: {
  allSavedItems: FolioItem[];
  entries: FolioEntry[];
  exportBackup: () => string;
  importBackup: (json: string) => void;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function reset() {
    if (timer.current) clearTimeout(timer.current);
    setSuccess("");
    setError("");
  }

  function handleExport(format: "md" | "json") {
    reset();
    const now = new Date();
    try {
      if (format === "md") {
        const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
        const md = buildFolioMarkdown(allSavedItems, today, undefined, entries);
        download(md, `sparkhub-curatorial-folio-${today}.md`, "text/markdown;charset=utf-8");
      } else {
        download(exportBackup(), `sparkhub-folio-backup-${now.getTime()}.json`, "application/json");
      }
      setSuccess(format);
      timer.current = setTimeout(reset, 2400);
    } catch {
      setError("导出失败，请重试。");
    }
  }

  async function restore(file: File) {
    reset();
    setReading(true);
    try {
      const json = await file.text();
      if (!picker.current || !window.confirm("导入将替换当前全部收藏、备注、收藏夹和个人标签。确定继续吗？")) return;
      importBackup(json);
      setSuccess("import");
      timer.current = setTimeout(reset, 3000);
    } catch (error) {
      setError(`导入失败，已保留原有收藏。${error instanceof Error ? error.message : "请检查备份文件。"}`);
    } finally {
      setReading(false);
    }
  }

  return (
    <div className="space-y-1 text-xs">
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        {entries.length > 0 && allSavedItems.length === entries.length && (
          <button type="button" onClick={() => handleExport("md")} title="导出全部收藏及备注"
            className="cursor-pointer rounded-full bg-dark px-2 py-2 text-surface hover:bg-accent sm:px-3">
            {success === "md" ? "✓ 已导出 MARKDOWN" : "↓ 导出策展笔记"}
          </button>
        )}
        {entries.length > 0 && (
          <button type="button" onClick={() => handleExport("json")} className={buttonStyle} aria-live="polite">
            {success === "json" ? "✓ 已备份" : "导出 JSON 备份"}
          </button>
        )}
        <button type="button" className={buttonStyle} disabled={reading} onClick={() => picker.current?.click()}>
          {reading ? "读取中…" : "导入 JSON"}
        </button>
        <input hidden type="file" ref={picker} accept=".json,application/json" aria-label="选择画夹备份文件"
          onChange={event => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) void restore(file);
          }} />
      </div>
      {error && <p role="alert" className="max-w-sm text-accent">{error}</p>}
      {success === "import" && <p role="status" className="text-green">已导入画夹备份</p>}
    </div>
  );
}
