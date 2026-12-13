import { readJson, updateStore } from "./editor/store.mjs";
import { inventory, emptyEvidence, probe, report, preserve, verifyCopies, recordReview } from "./editor/evidence.mjs";

const [action = "list", selector, filename] = process.argv.slice(2);
try {
  const rows = inventory();
  const result = await updateStore("evidence", emptyEvidence(), async store => {
    if (action === "verify") {
      const results = await verifyCopies(store);
      if (results.some(item => !item.ok)) process.exitCode = 1;
      return results;
    }
    if (action === "history") return store;
    const matches = rows.filter(row => !selector || row.url === selector || row.uses.some(use => use.id === selector));
    if (!matches.length) throw new Error("No catalog match for that URL or ID");
    if (action === "list" || action === "queue") {
      return report(store, matches).filter(item => action === "list" || item.needsReview);
    }
    if (!selector) throw new Error("Specify a catalog URL or work ID");
    if (action === "check") {
      const results = [];
      for (const row of matches) {
        const check = await probe(row);
        results.push(check);
        store.checks.push(check);
      }
      return results;
    }
    if (matches.length !== 1) throw new Error("Specify one exact URL for review or preservation");
    if (action === "review") return recordReview(store, matches[0], await readJson(filename));
    if (action === "save") return preserve(store, matches[0], await readJson(filename));
    throw new Error("Expected list, queue, check, review, save, verify or history");
  });
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
