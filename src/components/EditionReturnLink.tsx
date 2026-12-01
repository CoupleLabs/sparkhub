"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { editionFilterQuery, editionFeedPath, projectPath } from "@/lib/project-index";

const subscribe = (fn: () => void) => {
  window.addEventListener("popstate", fn);
  return () => window.removeEventListener("popstate", fn);
};
export default function EditionReturnLink({ editionId, project, children = "← 返回赛事作品" }: { editionId: string; project?: string; children?: React.ReactNode }) {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  const state = new URLSearchParams(search);
  const query = editionFilterQuery(state.get("q") || "", state.get("tag") || "", state.get("award") === "1");
  const path = project ? projectPath(editionId, project) : editionFeedPath(editionId);
  return <Link className="underline underline-offset-4" href={path + (query ? "?" + query : "")}>{children}</Link>;
}
