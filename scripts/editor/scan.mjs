async function getJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(12000), redirect: "error" });
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.json();
}

// These adapters read only the publishers' APIs. Never follow links submitted by authors.
export async function scan(sourceId, get = getJson) {
  if (sourceId === "github-projects") {
    const params = new URLSearchParams({
      q: "topic:design-tools stars:>=100 archived:false fork:false",
      sort: "updated", order: "desc", per_page: "10",
    });
    const data = await get("https://api.github.com/search/repositories?" + params);
    if (data.incomplete_results || !Array.isArray(data.items)) throw new Error("Incomplete GitHub results");
    return data.items.map(repo => ({
      entryId: String(checkId(repo.id)), name: repo.name, url: repo.html_url,
      aliases: [repo.full_name], observation: "待核对仓库说明和实际界面",
    }));
  }
  if (sourceId !== "show-hn") throw new Error("No automatic adapter for " + sourceId);
  const base = "https://hacker-news.firebaseio.com/v0/";
  const ids = await get(base + "showstories.json");
  if (!Array.isArray(ids)) throw new Error("Invalid Show HN response");
  const items = await Promise.all(ids.slice(0, 10).map(async id => {
    const story = await get(base + "item/" + checkId(id) + ".json");
    if (!story || story.id !== id) throw new Error("Missing Show HN item " + id);
    if (story.dead || story.deleted) return null;
    if (story.type !== "story" || !story.title) throw new Error("Invalid Show HN story");
    const discussion = "https://news.ycombinator.com/item?id=" + id;
    return {
      entryId: String(id), name: story.title.replace(/^Show HN:\s*/i, ""),
      url: story.url || discussion, discussion, observation: "待核对作者讨论和原作",
    };
  }));
  return items.filter(Boolean);
}

function checkId(id) {
  if (!Number.isSafeInteger(id) || id < 1) throw new Error("Invalid source ID");
  return id;
}
