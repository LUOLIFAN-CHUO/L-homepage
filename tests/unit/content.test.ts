import assert from "node:assert/strict";
import test from "node:test";
import { bodySections, libraryOrder, projectPath, parseSections, validPublishedOn, type Project } from "../../src/content/model.ts";

test("preserves the three permanent project routes", () => {
  assert.equal(projectPath("ja", "l-homepage"), "/library/l-homepage/");
  assert.equal(projectPath("en", "l-homepage"), "/en/library/l-homepage/");
  assert.equal(projectPath("zh", "l-homepage"), "/zh/library/l-homepage/");
});

test("reports a missing section separately from malformed section ordering", () => {
  assert.deepEqual(parseSections("# ja\n日本語\n\n# zh\n中文"), { ja: "日本語", zh: "中文" });
  assert.equal(parseSections("# en\nEnglish\n# ja\n日本語"), null);
  assert.equal(parseSections("# ja\n日本語\n# ja\n日本語"), null);
});

test("validates calendar dates and the Tokyo cutoff", () => {
  assert.equal(validPublishedOn("2024-02-29", "2026-12-07"), true);
  assert.equal(validPublishedOn("2025-02-29", "2026-12-07"), false);
  assert.equal(validPublishedOn("2026-12-08", "2026-12-07"), false);
});

test("shows the newest two projects as exhibits and the rest as cards", () => {
  const project = (slug: string, publishedOn: string) =>
    ({ slug, publishedOn, locales: { ja: { name: slug }, en: { name: slug }, zh: { name: slug } } }) as unknown as Project;
  const projects = [project("old", "2026-01-01"), project("b-same", "2026-02-01"), project("new", "2026-03-01"), project("a-same", "2026-02-01")];
  const { exhibits, others } = libraryOrder(projects, "ja");
  assert.deepEqual(exhibits.map(({ slug }) => slug), ["new", "a-same"]);
  assert.deepEqual(others.map(({ slug }) => slug), ["b-same", "old"]);
  assert.deepEqual(libraryOrder(projects.slice(0, 1), "ja"), { exhibits: [projects[0]], others: [] });
  const unlisted = { ...project("hidden", "2026-04-01"), unlisted: true };
  assert.deepEqual(libraryOrder([unlisted, ...projects], "ja"), { exhibits, others });
  assert.deepEqual(libraryOrder([unlisted], "ja"), { exhibits: [], others: [] });
});

test("splits a project body into headed sections and keeps plain paragraphs", () => {
  assert.deepEqual(bodySections("最初の段落\n\n次の段落"), [{ paragraphs: ["最初の段落", "次の段落"] }]);
  assert.deepEqual(bodySections("## 課題\n一つ目\n\n二つ目\n\n## 工夫\n\n三つ目"), [
    { heading: "課題", paragraphs: ["一つ目", "二つ目"] },
    { heading: "工夫", paragraphs: ["三つ目"] },
  ]);
});
