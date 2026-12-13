import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { inventory, emptyEvidence, probe, report, recordReview, preserve, verifyCopies } from "./editor/evidence.mjs";

const row = { url: "https://example.org/results", uses: [{ id: "a", role: "award" }, { id: "b", role: "award" }] };

test("redirects, access limits, missing pages and timeouts require review, never removal", async () => {
  for (const [code, status] of [[301, "redirect"], [403, "restricted"], [429, "restricted"],
    [404, "missing"], [410, "missing"], [503, "temporary"], [0, "temporary"]]) {
    const store = emptyEvidence();
    const check = await probe(row, async (url, options) => {
      assert.equal(options.redirect, "manual");
      assert.equal(options.method, "HEAD");
      if (!code) throw new DOMException("timeout", "TimeoutError");
      return new Response(null, { status: code, headers: { location: "/moved" } });
    });
    store.checks.push(check);
    assert.equal(check.status, status);
    if (code === 301) assert.equal(check.location, "/moved");
    if (!code) assert.equal(check.error, "TimeoutError");
    assert.equal(report(store, [row])[0].needsReview, true);
    assert.deepEqual(store.reviews, []);
  }
});

test("only editorial review settles a shared results page for one work at a time", async () => {
  const store = emptyEvidence();
  store.checks.push(await probe(row, async () => new Response(null)));
  assert.equal(report(store, [row])[0].needsReview, true);
  const input = { status: "verified", workId: "a", note: "核对原文", resultDate: "2026-12-02" };
  assert.throws(() => recordReview(store, row, { ...input, publishedAt: "2026-02-30" }));
  const reviewed = recordReview(store, row, input);
  assert.equal(reviewed.discoveredAt, null);
  assert.equal(reviewed.publishedAt, null);
  assert.equal(reviewed.resultDate, input.resultDate);
  assert.deepEqual(report(store, [row])[0].uses.map(use => use.needsReview), [false, true]);
  recordReview(store, row, { ...input, workId: "b", status: "confirmed-missing" });
  assert.equal(report(store, [row])[0].needsReview, false);
  assert.equal(row.uses.length, 2);
});

test("manual sources are skipped and event dates cannot leak into result dates", async () => {
  const rows = inventory();
  const veil = rows.find(row => row.url === "https://devpost.com/software/veil-6nywez");
  assert.equal((await probe(veil, () => { throw new Error("must not fetch"); })).status, "manual");
  assert.equal(veil.uses.find(use => use.role === "award").resultDate, undefined);
  const winner = rows.flatMap(row => row.uses).find(use => use.id.includes("hallucinations-of-the-unseen") && use.role === "award");
  assert.equal(winner.resultDate, "2026-12-01");
  assert.equal(rows.length, new Set(rows.map(item => item.url)).size);
});

test("permitted private copies are deduplicated and integrity-checked", async () => {
  const dir = await mkdtemp(join(tmpdir(), "sparkhub-copy-"));
  try {
    const store = emptyEvidence();
    const file = join(dir, "result.txt");
    await writeFile(file, "PRIVATE-EVIDENCE-CHECK");
    await assert.rejects(preserve(store, row, { file, note: "test" }, dir));
    const input = { file, permission: "Self-authored fixture", note: "test" };
    const copy = await preserve(store, row, input, dir);
    await preserve(store, row, input, dir);
    assert.equal(store.copies.length, 1);
    assert.equal((await verifyCopies(store, dir))[0].ok, true);
    await writeFile(join(dir, "copies", copy.sha256), "modified");
    assert.equal((await verifyCopies(store, dir))[0].ok, false);
  } finally {
    await rm(dir, { force: true, recursive: true });
  }
});
