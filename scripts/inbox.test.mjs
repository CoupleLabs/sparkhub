import test from "node:test";
import assert from "node:assert/strict";
import { emptyInbox, exportArticle, ingest, plan, review, stats, suggestions } from "./editor/inbox.mjs";
import { scan } from "./editor/scan.mjs";
import { curationBatches } from "./editor/catalog.mjs";

const at = "2026-12-12T00:00:00Z";
const item = { entryId: "99", url: "https://example.org/demo?utm_source=foo", name: "Sketch tests", observation: "PRIVATE-INBOX-FIXTURE" };
const approval = { status: "approved", workId: "demo-work", seconds: 12, observation: "用户能对照两版稿件。", evidenceUrl: "https://example.org/demo" };
const article = { title: "示例", categoryLabel: "工具", creatorOrHost: "作者", summary: "对照画面", tags: ["设计"], issueNo: "测试", sourceName: "原作" };

test("plans use real source cadences and failed reads stay due", async () => {
  const inbox = emptyInbox();
  assert.equal(plan(inbox).find(row => row.id === "siteinspire").mode, "manual");
  assert.equal(plan(inbox).find(row => row.id === "github-projects").cadence, "weekly");
  const run = await ingest(inbox, "show-hn", () => [item, { ...item, entryId: "invalid", url: "javascript:bad" }], at);
  assert.equal(run.status, "failed");
  assert.equal(run.added, undefined);
  assert.equal(inbox.candidates.length, 0);
  assert.ok(plan(inbox, Date.parse(at)).find(row => row.id === "show-hn").due);
  assert.equal((await ingest(inbox, "show-hn", () => [], at)).status, "unchanged");
  assert.equal(plan(inbox, Date.parse(at)).find(row => row.id === "show-hn").due, false);
});

test("two sources link to one reviewed work without exposing pending material", async () => {
  const inbox = emptyInbox();
  await ingest(inbox, "show-hn", () => [item, item], at);
  await ingest(inbox, "show-hn", () => [item], at);
  await ingest(inbox, "siteinspire", () => [{ ...item, name: "Different", url: approval.evidenceUrl }], at);
  assert.equal(inbox.candidates.length, 2);
  const [first, second] = inbox.candidates;
  const order = Math.max(...curationBatches.map(batch => batch.order)) + 1;
  assert.throws(() => exportArticle(inbox, first.key, order));
  assert.throws(() => review(inbox, first.key, approval));
  review(inbox, first.key, { status: "needs-evidence", reason: "查作者页", seconds: 4 });
  assert.throws(() => exportArticle(inbox, first.key, order));
  review(inbox, first.key, { ...approval, article: { ...article, privateNote: "PRIVATE-INBOX-FIXTURE" } });
  assert.equal(suggestions(inbox, second)[0].id, approval.workId);
  assert.throws(() => review(inbox, second.key, { ...approval, article }));
  review(inbox, second.key, approval);
  assert.throws(() => exportArticle(inbox, second.key, order));
  const content = exportArticle(inbox, first.key, order);
  assert.match(content, /demo-work/);
  assert.doesNotMatch(content, /PRIVATE-INBOX-FIXTURE/);
  assert.deepEqual(stats(inbox).bySource.map(s => [s.newWorks, s.extraSources, s.duplicates, s.reviewSeconds]), [[1,0,2,16],[0,1,0,12]]);
});

test("an existing work accepts a supplemental source, rejected items retain reasons", async () => {
  const inbox = emptyInbox();
  await ingest(inbox, "siteinspire", () => [{ ...item, aliases: ["givemotion"] }, { ...item, entryId: "101" }]);
  const [first, second] = inbox.candidates;
  assert.ok(suggestions(inbox, first).some(match => match.id === "givemotion-render-parts"));
  review(inbox, first.key, { ...approval, workId: "givemotion-render-parts" });
  review(inbox, second.key, { status: "rejected", seconds: 2, reason: "重复" });
  assert.equal(second.reason, "重复");
  assert.equal(stats(inbox).bySource[0].newWorks, 0);
  assert.equal(stats(inbox).bySource[0].extraSources, 1);
});

test("adapters consume public API data and stop on incomplete results", async () => {
  const github = await scan("github-projects", async () => ({ items: [{ id: 3, name: "Tool", full_name: "a/Tool", html_url: item.url }] }));
  assert.equal(github[0].entryId, "3");
  const hn = await scan("show-hn", async url => url.includes("showstories") ? [5] : { id: 5, type: "story", title: "Show HN: Test" });
  assert.equal(hn[0].name, "Test");
  assert.equal(hn[0].url, hn[0].discussion);
  await assert.rejects(scan("github-projects", async () => ({ items: [], incomplete_results: true })));
  await assert.rejects(scan("siteinspire"));
});
