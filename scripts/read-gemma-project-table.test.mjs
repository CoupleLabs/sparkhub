import assert from "node:assert/strict";
import test from "node:test";
import { readGemmaProjectTable } from "./read-gemma-project-table.mjs";
const heading = "## 3. Community Projects Using LiteRT & LiteRT-LM";
const header = "| Project | Code | Demo | Runtime | Summary |";
const row = "| **Project** 🥇 *Best Use of LiteRT (1st)* | [GitHub](https://github.com/org/repo/compare/main...feature) | [Video](https://example.org/demo) | LiteRT-LM | Original description not imported. |";
const input = (...rows) => [heading, "", header, "| :--- | :--- | :--- | :--- | :--- |", ...rows].join("\n");

test("Gemma organizer reader keeps provenance links, track award and runtime but not upstream prose", () => {
  assert.deepEqual(readGemmaProjectTable(input(row)), [{
    name: "Project", sourceUrl: "https://github.com/org/repo/compare/main...feature",
    runtime: "LiteRT-LM", award: "Best Use of LiteRT (1st)", demo: { label: "Video", url: "https://example.org/demo" },
  }]);
  assert.equal(readGemmaProjectTable(input(row.replace("[Video](https://example.org/demo)", "—")))[0].demo, undefined);
});
test("Gemma organizer reader stops on format drift, duplicate rows and unsafe links", () => {
  assert.throws(() => readGemmaProjectTable(input(row, row)), /duplicate/);
  assert.throws(() => readGemmaProjectTable(input(row).replace("| Summary |", "| Description |")), /format/);
  assert.throws(() => readGemmaProjectTable(input(row.replace("https://example.org/demo", "https://name@example.org/demo"))), /credentials/);
});
