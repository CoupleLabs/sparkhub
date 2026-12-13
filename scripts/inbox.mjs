import { emptyInbox, exportArticle, ingest, plan, review, stats, suggestions } from "./editor/inbox.mjs";
import { scan } from "./editor/scan.mjs";
import { readJson, updateStore } from "./editor/store.mjs";

const [action = "plan", id, arg] = process.argv.slice(2);
try {
  const result = await updateStore("inbox", emptyInbox(), async inbox => {
    switch (action) {
      case "plan": return plan(inbox).filter(row => row.due && (!id || row.cadence === id));
      case "list": return inbox.candidates.filter(item => !id || item.status === id)
        .map(item => ({ ...item, matches: suggestions(inbox, item) }));
      case "stats": return stats(inbox);
      case "runs": return inbox.runs;
      case "scan":
      case "import": {
        if (action === "scan" && !["github-projects", "show-hn"].includes(id)) throw new Error("Manual sources require import");
        const run = await ingest(inbox, id, () => action === "scan" ? scan(id) : readJson(arg));
        if (run.status === "failed") process.exitCode = 1;
        return run;
      }
      case "review": return review(inbox, id, await readJson(arg));
      case "export": return exportArticle(inbox, id, Number(arg));
      default: throw new Error("Expected plan, scan, import, runs, list, review, export or stats");
    }
  });
  process.stdout.write(typeof result === "string" ? result : JSON.stringify(result, null, 2) + "\n");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
