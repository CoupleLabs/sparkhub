import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateEdition } from "./validate-project-edition.mjs";

const fixture = () => JSON.parse(readFileSync(new URL("../src/content/hackathon-projects/vexohacks-2026.json", import.meta.url), "utf8"));
test("accepts confirmed public edition, separates official rank from track awards", () => {
  const edition = validateEdition(fixture());
  assert.deepEqual(edition.projects.map(project => project.award?.overallRank).filter(Boolean), [1, 2, 3]);
});
test("rejects repeat URLs, private fields, invalid dates, fake duplicate rank and unauthorized image metadata", () => {
  const duplicate = fixture();
  duplicate.projects[1].sourceUrl = duplicate.projects[0].sourceUrl + "?utm_source=sample";
  assert.throws(() => validateEdition(duplicate), /Duplicate project/);
  const privateFields = fixture();
  privateFields.projects[0].email = "name@example.invalid";
  assert.throws(() => validateEdition(privateFields), /Invalid public project fields/);
  const date = fixture();
  date.date = "2026-02-29";
  assert.throws(() => validateEdition(date), /Invalid edition/);
  const rank = fixture();
  rank.projects[1].award.overallRank = 1;
  assert.throws(() => validateEdition(rank), /duplicate overall rank/);
  const media = fixture();
  media.projects[0].preview = { path: "https://example.invalid/image.png" };
  assert.throws(() => validateEdition(media), /Preview requires/);
});

test("curated Gemma records keep official track awards separate and allow only HTTPS demo links", () => {
  const edition = JSON.parse(readFileSync(new URL("../src/content/hackathon-projects/gemma-hardware-hackathon-2026.json", import.meta.url), "utf8"));
  assert.equal(validateEdition(edition).projects.length, 6);
  assert.equal(edition.projects.filter(project => project.award).length, 4);
  assert.equal(edition.projects.some(project => project.award?.overallRank), false);
  assert.equal(edition.projects.filter(project => project.demoUrl).length, 4);
  assert.match(edition.galleryLabel, /29 个公开 LiteRT 项目/);
  edition.projects[0].demoUrl = "http://example.invalid/preview";
  assert.throws(() => validateEdition(edition), /Invalid public project/);
});

test("catalog supports competition date ranges and result-date design awards with direct evidence", () => {
  const readEdition = id => JSON.parse(readFileSync(new URL(`../src/content/hackathon-projects/${id}.json`, import.meta.url), "utf8"));
  const design = readEdition("apple-design-awards-2026");
  assert.equal(validateEdition(design).kind, "design-award");
  assert.equal(design.dateBasis, "results");
  assert.ok(design.projects.every(project => !project.award.overallRank));
  design.projects[0].award.url = "https://user:pass@example.invalid/results";
  assert.throws(() => validateEdition(design), /Invalid award/);
  const range = readEdition("genai-zurich-2026");
  assert.equal(validateEdition(range).endDate, "2026-04-02");
  range.endDate = "2026-03-31";
  assert.throws(() => validateEdition(range), /Invalid edition/);
});
