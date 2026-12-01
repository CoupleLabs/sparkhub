"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { editionFilterQuery, editionPath } from "@/lib/project-index";

const subscribe = (fn: () => void) => {
  window.addEventListener("popstate", fn);
  return () => window.removeEventListener("popstate", fn);
};
export default function EditionReturnLink({ editionId }: { editionId: string }) {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  const state = new URLSearchParams(search);
  const query = editionFilterQuery(state.get("q") || "", state.get("tag") || "", state.get("award") === "1");
  return <Link className="underline underline-offset-4" href={editionPath(editionId) + (query ? "?" + query : "")}>← 返回赛事作品</Link>;
}
