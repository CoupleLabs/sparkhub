"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";

const STORAGE_KEY = "sparkhub:curatorial-folio";
const CHANGE_EVENT = "sparkhub:folio-change";
let memorySnapshot = "[]";
let memoryOnly = false;

export const VALID_FOLIO_IDS: ReadonlySet<string> = new Set([
  "eagle-asset-library", "are-na", "pureref", "karakeep",
  "readwise-reader", "netnewswire", "wallabag-reader", "freshrss",
  "todoist-board", "trello-cards", "linear-cycles", "vikunja-views",
  "tally-forms", "typeform-logic", "google-forms-sections", "formbricks-surveys",
  "immich-people", "ente-photos", "photoprism-filters",
  "antennapod-queue", "pocket-casts", "overcast-audio",
  "penpot-inspect", "figma-dev-mode", "zeplin-version-diff",
  "google-calendar-bookings", "calcom-buffers", "doodle-group-poll",
  "loop-habits", "streaks-habits", "habitica-tasks",
  "actual-envelope", "cashew-expenses", "mmex-split",
  "figjam-voting", "milanote-columns",
  "day-one-revisit", "daylio-mood",
  "spike-notes", "kinopio", "excalidraw",
  "apple-app-store", "alternativeto",
  "rednotebook", "joplin", "qownnotes", "github-projects",
  "offlaneai-bg-refine", "pixeltokb-file-size-check", "cull-xmp-handoff",
  "v2ex-share-creation", "paperlens-ocr-review", "layerive-image-variants",
  "bg-be-gone", "episode-landing-page-experiments",
  "product-hunt-daily", "show-hn", "uneed-launches", "github-trending", "hugging-face-spaces",
  // Featured cards (Wing II)
  "1", "2", "3", "4", "5", "6", "7", "8",
  "9", "10", "11", "12", "13", "14", "15", "16",
  // Daily curations (Wing I)
  "ultramock",
  "d20-bench",
  "neurips-2026-videomama-plusplus",
  "elevencreative-flows-studio",
  "nodetool-storyboard-takes",
  "qwen-svg-editable-motion",
  "crispy-squish-pressure-release",
  "givemotion-render-parts",
  "color-schemer-semantic-tokens",
  "callable-lipsync",
  "excalideo-ai-edit-history",
  "siggraph-asia-2026-egoplay", "siggraph-asia-2026-many-videos-browsing",
  "siggraph-asia-2026-memcomposer", "siggraph-asia-2026-give",
  "siggraph-asia-2026-canvascomposer", "siggraph-asia-2026-cucat", "siggraph-asia-2026-mise-en-video",
  "aie-code-2026-artcraft-workbenches", "agent-engineering-london-2026-colvin-constraints", "figma-config-2026-brand-studio-case",
  "aie-code-2026-lovable-long-running-agents", "aie-code-2026-duolingo-ios-test-workflow",
  "vexohacks-2026-wearables", "hoverstates-web-inspiration", "veil-vexohacks-prototype",
  "c13", "c14", "c15", "c16", "c17", "c18",
  "c9", "c10", "c11", "c12",
  "c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8",
  // Hackathon products (Wing III)
  "jayu-ai-assistant",
  "gaze-link-als",
  "viddyscribe-web",
  "daogenie-governance",
  "ethpark-qr-mobile",
  "minidao-telegram",
  "ore-fair-mining",
  "banger-lol-creator",
  "meshmap-city-champ",
  "good-samaritan-vision",
  "skysplat-gaussian-drones",
  "coderepair-autonomous",
  "signal-seal-agent-audit",
  "scribemind-canvas",
  "pocketchef-ai-mobile",
  "subtlenote-offline-journal",
  "pianoverse-spatial-piano",
  "cellsculpt-spatial-bio",
  "artifacts-flow-builder",
  "legaleagle-contract-arena",
  // AI contest cards (Wing IV)
  "a1", "a2", "a3", "a4", "a5", "a6",
  // Inspiration sources (Wing V)
  "mobbin", "page-flows", "refero", "60fps", "pttrns", "appshots",
  "collect-ui", "checklist-design", "design-spells", "figma-community",
  "dribbble", "nicelydone", "saasframe", "saas-interface", "mobbin-web",
  "landingfolio", "navbar-gallery", "footer-design", "supahero", "bento-grids",
  "siteinspire", "landbook", "lapa-ninja", "one-page-love", "minimal-gallery",
  "httpster", "dark-design", "recent", "awwwards", "cssda", "the-fwa",
  "behance", "component-gallery", "design-system-gallery",
  "design-systems-repo", "designsystems-one", "apple-hig", "material-3",
  "fluent-2", "ibm-carbon", "shopify-polaris", "atlassian", "ant-design",
  "adobe-spectrum", "github-primer", "uswds", "brand-new",
  "the-brand-identity", "bpando", "mindsparkle", "its-nice-that",
  "typographic-posters", "pinterest", "fonts-in-use", "typewolf",
  "google-fonts", "fontshare", "font-in-logo", "adobe-color", "coolors",
  "color-hunt", "realtime-colors", "happy-hues", "colorspace", "lottiefiles",
  "codrops", "motionographer", "lucide", "phosphor", "iconoir", "heroicons",
  "unsplash", "pexels", "nappy", "noun-project", "undraw", "open-doodles",
  "blush", "shots", "mockup-world", "ls-graphics", "uisdc", "zcool", "gtn9",
  "digitaling", "ui-cn",
]);

export const BookmarkIdsContext = createContext(VALID_FOLIO_IDS);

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

export function parseFolioIds(snapshot: string, validIds = VALID_FOLIO_IDS): string[] {
  try {
    const parsed: unknown = JSON.parse(snapshot);
    return Array.isArray(parsed)
      ? [
          ...new Set(
            parsed.filter(
              (id): id is string =>
                typeof id === "string" && validIds.has(id)
            )
          ),
        ]
      : [];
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
    toggleLike(id: string) {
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
