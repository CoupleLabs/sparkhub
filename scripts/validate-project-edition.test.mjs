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

test("the Tokyo embedded demo matches its author video and the Toronto frame has a credited local preview", () => {
  const load = id => JSON.parse(readFileSync(new URL(`../src/content/hackathon-projects/${id}.json`, import.meta.url), "utf8"));
  const tokyo = load("ai-companion-tokyo-2026");
  assert.ok(validateEdition(tokyo));
  tokyo.projects.find(project => project.youtubeDemoId).youtubeDemoId = "aaaaaaaaaaa";
  assert.throws(() => validateEdition(tokyo), /must match/);
  const toronto = validateEdition(load("huskyhack-toronto-2026"));
  assert.equal(toronto.projects[0].preview.path, "/project-previews/otaghdb.webp");
});

test("Tipstat allows distinct overall ranks sourced to one official results page", () => {
  const actual = JSON.parse(readFileSync(new URL("../src/content/hackathon-projects/tipstat-memory-hack-2026.json", import.meta.url), "utf8"));
  assert.equal(validateEdition(actual), actual);
  const duplicate = structuredClone(actual);
  duplicate.projects[1].award.overallRank = 1;
  assert.throws(() => validateEdition(duplicate), /duplicate overall rank/);
  delete duplicate.projects[1].award;
  assert.throws(() => validateEdition(duplicate), /Duplicate project/);
});

test("robo.innovate shares official results without inventing category ranks", () => {
  const race = JSON.parse(readFileSync(new URL("../src/content/hackathon-projects/robo-innovate-2026.json", import.meta.url), "utf8"));
  assert.doesNotThrow(() => validateEdition(race));
  assert.equal(race.projects.filter(p => p.award).length, 3);
  assert.equal(race.projects.filter(p => p.award?.overallRank === 1).length, 1);
  assert.equal(race.projects.find(p => p.slug === "kalmankrew-brick-sorting").award, undefined);
  race.projects[2].award.label = race.projects[1].award.label;
  assert.throws(() => validateEdition(race), /Duplicate project/);
});

test("explicit ties require the same official ranking and distinct project sources", async () => {
  const { readFile } = await import("node:fs/promises");
  const edition = JSON.parse(await readFile(new URL("../src/content/hackathon-projects/slapjam-3-2026.json", import.meta.url)));
  assert.deepEqual(validateEdition(edition).projects.map(p => p.award.overallRank), [1, 1, 3, 4, 4, 4]);
  const implicit = structuredClone(edition);
  delete implicit.projects[1].award.tied;
  assert.throws(() => validateEdition(implicit), /duplicate overall rank/);
  const differentSource = structuredClone(edition);
  differentSource.projects[1].award.url = edition.officialUrl;
  assert.throws(() => validateEdition(differentSource), /duplicate overall rank/);
  const sameProject = structuredClone(edition);
  sameProject.projects[1].sourceUrl = sameProject.projects[0].sourceUrl;
  assert.throws(() => validateEdition(sameProject), /Duplicate project/);
});
