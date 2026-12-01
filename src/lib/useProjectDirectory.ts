"use client";

import { useEffect, useState } from "react";
import type { SearchableProject } from "./project-index";

let request: Promise<SearchableProject[]> | undefined;
function loadDirectory() {
  request ??= fetch((process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/project-index.json")
    .then(response => {
      if (!response.ok) throw new Error("Project index unavailable");
      return response.json() as Promise<SearchableProject[]>;
    })
    .catch(error => {
      request = undefined;
      throw error;
    });
  return request;
}

export function useProjectDirectory(enabled: boolean) {
  const [projects, setProjects] = useState<SearchableProject[]>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!enabled || projects) return;
    let active = true;
    loadDirectory().then(
      items => { if (active) setProjects(items); },
      () => { if (active) setFailed(true); }
    );
    return () => { active = false; };
  }, [enabled, projects, attempt]);
  return { projects, failed, retry() { setFailed(false); setAttempt(n => n + 1); } };
}
