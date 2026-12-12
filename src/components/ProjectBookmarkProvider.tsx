"use client";

import { useMemo } from "react";
import { BookmarkIdsContext } from "@/lib/useCuratorialFolio";

export default function ProjectBookmarkProvider({ ids, children }: {
  ids: string[];
  children: React.ReactNode;
}) {
  const validIds = useMemo(() => new Set(ids), [ids]);
  return <BookmarkIdsContext.Provider value={validIds}>{children}</BookmarkIdsContext.Provider>;
}
