import assert from "node:assert/strict";
import test from "node:test";
import { projectPath, parseSections, validPublishedOn } from "../../src/content/model.ts";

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
