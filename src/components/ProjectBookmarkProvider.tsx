"use client";

import { useMemo } from "react";
import { VALID_FOLIO_IDS, BookmarkIdsContext } from "@/lib/useCuratorialFolio";

export default function ProjectBookmarkProvider({ ids, children }: {
  ids: string[];
  children: React.ReactNode;
}) {
  const validIds = useMemo(() => new Set([...VALID_FOLIO_IDS, ...ids]), [ids]);
  return <BookmarkIdsContext.Provider value={validIds}>{children}</BookmarkIdsContext.Provider>;
}
