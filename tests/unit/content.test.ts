import assert from "node:assert/strict";
import test from "node:test";
import { squarify, stocks } from "../../src/site/heatmap.ts";
import { bodySections, featured, libraryOrder, projectPath, parseSections, validPublishedOn, type Project } from "../../src/content/model.ts";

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

const project = (slug: string, publishedOn: string) =>
  ({ slug, publishedOn, locales: { ja: { name: slug }, en: { name: slug }, zh: { name: slug } } }) as unknown as Project;

test("shows the newest two projects as exhibits when none of them is featured", () => {
  const projects = [project("old", "2026-01-01"), project("b-same", "2026-02-01"), project("new", "2026-03-01"), project("a-same", "2026-02-01")];
  const { exhibits, others } = libraryOrder(projects, "ja");
  assert.deepEqual(exhibits.map(({ slug }) => slug), ["new", "a-same"]);
  assert.deepEqual(others.map(({ slug }) => slug), ["b-same", "old"]);
  assert.deepEqual(libraryOrder(projects.slice(0, 1), "ja"), { exhibits: [projects[0]], others: [] });
  const unlisted = { ...project("hidden", "2026-04-01"), unlisted: true };
  assert.deepEqual(libraryOrder([unlisted, ...projects], "ja"), { exhibits, others });
  assert.deepEqual(libraryOrder([unlisted], "ja"), { exhibits: [], others: [] });
});

test("leads with the featured projects in their fixed order and fills a gap with the newest", () => {
  const rest = [project("older", "2026-01-01"), project("newer", "2026-03-01")];
  const chosen = featured.map((slug) => project(slug, "2025-12-01"));
  const slugs = (projects: Project[]) => Object.values(libraryOrder(projects, "ja")).map((group) => group.map(({ slug }) => slug));
  assert.deepEqual(slugs([...rest, ...chosen.toReversed()]), [featured, ["newer", "older"]]);
  assert.deepEqual(slugs([...rest, chosen[1]]), [[featured[1], "newer"], ["older"]]);
  assert.deepEqual(slugs([...rest, { ...chosen[0], unlisted: true }, chosen[1], chosen[2]]), [[featured[1], featured[2]], ["newer", "older"]]);
});

test("splits a project body into headed sections and keeps plain paragraphs", () => {
  assert.deepEqual(bodySections("最初の段落\n\n次の段落"), [{ paragraphs: ["最初の段落", "次の段落"] }]);
  assert.deepEqual(bodySections("## 課題\n一つ目\n\n二つ目\n\n## 工夫\n\n三つ目"), [
    { heading: "課題", paragraphs: ["一つ目", "二つ目"] },
    { heading: "工夫", paragraphs: ["三つ目"] },
  ]);
});

test("fills the heatmap with tiles sized by the number of predictions", () => {
  const total = stocks.reduce((sum, { volume }) => sum + volume, 0);
  for (const [width, height] of [[1000, 640], [390, 400]]) {
    const tiles = squarify(stocks, width, height);
    assert.equal(tiles.length, stocks.length);
    for (const { stock, x, y, w, h } of tiles) {
      assert.ok(Math.abs(w * h - stock.volume / total * width * height) < 1e-6);
      assert.ok(x >= 0 && y >= 0 && x + w <= width + 1e-6 && y + h <= height + 1e-6);
    }
  }
});
