import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import sharp from "sharp";
import { identity } from "../../src/content/model.ts";
import { inspectContent } from "../../src/content/read.ts";
import { runSite } from "../../scripts/site.ts";

async function fixture() {
  const root = await mkdtemp(join(tmpdir(), "l-ibrary-test-"));
  for (const path of ["src", "public", "package.json", "astro.config.ts", "tsconfig.json"]) {
    await cp(new URL(`../../${path}`, import.meta.url), join(root, path), { recursive: true });
  }
  await symlink(new URL("../../node_modules", import.meta.url), join(root, "node_modules"), "dir");
  await rm(join(root, "src/content/projects"), { recursive: true, force: true });
  const projectPath = join(root, "src/content/projects/fixture");
  await mkdir(projectPath, { recursive: true });
  await writeFile(join(root, "src/content/profile.md"), `---
schemaVersion: 1
displayName: Fixture Person
locales:
  ja: { role: 検証用 }
  en: { role: Fixture role }
  zh: { role: 测试角色 }
skills: [Astro]
links:
  github: https://example.org/profile
  platforms: []
---
`);
  const file = join(projectPath, "index.md");
  const markdown = `---
schemaVersion: 1
slug: fixture
kind: project
status: published
publishedOn: "2026-12-06"
projectUrl: https://example.org/source
technologies: [Astro]
screenshot:
  src: ./shot.png
  alt: { ja: 試験の画像, en: Test image, zh: 测试图片 }
locales:
  ja: { name: 試験の項目, tagline: 日本語の説明, points: [{ label: 要点, text: 一つ目 }, { label: 操作, text: 二つ目 }] }
  en: { name: Test project, tagline: English description, points: [{ label: Point, text: First }, { label: Controls, text: Second }] }
  zh: { name: 测试项目, tagline: 中文说明, points: [{ label: 要点, text: 第一条 }, { label: 操作, text: 第二条 }] }
---
# ja
日本語の本文です。

# en
English paragraphs.

# zh
中文正文。
`;
  await writeFile(file, markdown);
  await sharp({ create: { width: 320, height: 180, channels: 3, background: "#eeeeee" } }).png().toFile(join(projectPath, "shot.png"));
  return { root, file, markdown };
}

test("builds three languages and rejects changes without replacing the previous complete output", async (t) => {
  const { root, file, markdown } = await fixture();
  t.after(() => rm(root, { recursive: true, force: true }));
  const options = {
    root,
    now: new Date("2026-12-07T02:00:00Z"),
    loadBaseline: async () => ({ entries: [identity("fixture")] }),
  };
  assert.equal(await runSite("build", [], options), 0);
  assert.match(await readFile(join(root, "dist/index.html"), "utf8"), /Fixture Person/);
  assert.match(await readFile(join(root, "dist/library/fixture/index.html"), "utf8"), /日本語の本文です。/);
  const english = await readFile(join(root, "dist/en/library/fixture/index.html"), "utf8");
  assert.match(english, /English paragraphs/);
  assert.match(english, /href="\/zh\/library\/fixture\//);
  assert.match(await readFile(join(root, "dist/zh/library/fixture/index.html"), "utf8"), /lang="zh-Hans"/);
  assert.deepEqual(await readdir(join(root, "dist/media")), ["fixture-320.webp"]);
  const library = await readFile(join(root, "dist/library/index.html"), "utf8");
  assert.match(library, /data-id="S-02\.E-03\.1"/);
  assert.match(library, /<dt[^>]*>要点<\/dt><dd[^>]*>一つ目<\/dd>/);
  assert.match(library, /href="\/library\/fixture\/"/);
  assert.doesNotMatch(library, /2026-12-06|data-id="S-02\.E-05"/);
  const home = await readFile(join(root, "dist/index.html"), "utf8");
  assert.match(home, /<article class="exhibit" data-id="S-01\.E-09\.1"/);
  assert.match(home, /<h3 class="item-name exhibit-name"/);
  const styles = await readFile(join(root, "dist/fonts.css"), "utf8");
  assert.match(styles, /Shippori Mincho/);
  assert.ok(Buffer.byteLength(styles) < 60_000);

  await writeFile(file, markdown.replace("English paragraphs.", ""));
  const invalid = await inspectContent(root, "2026-12-07", [identity("fixture")]);
  assert.deepEqual(invalid.diagnostics.map(({ field }) => field), ["body.en"]);
  assert.equal(await runSite("build", [], options), 1);
  assert.equal(await readFile(join(root, "dist/en/library/fixture/index.html"), "utf8"), english);
});

test("aggregates independent errors and protects already published project URLs", async (t) => {
  const { root, file, markdown } = await fixture();
  t.after(() => rm(root, { recursive: true, force: true }));
  await writeFile(file, markdown.replace("2026-12-06", "2026-12-08").replace("English paragraphs.", ""));
  const result = await inspectContent(root, "2026-12-07", [identity("previous-release")]);
  assert.deepEqual(result.diagnostics.map(({ field }) => field), ["body.en", "publishedOn", "slug"]);
  assert.equal(result.content, undefined);
});

test("requires two or three points in every language and accepts an optional phone screenshot", async (t) => {
  const { root, file, markdown } = await fixture();
  t.after(() => rm(root, { recursive: true, force: true }));
  const inspect = () => inspectContent(root, "2026-12-07", [identity("fixture")]);

  await writeFile(file, markdown.replace(", points: [{ label: Point, text: First }, { label: Controls, text: Second }]", ""));
  assert.deepEqual((await inspect()).diagnostics.map(({ field }) => field), ["locales.en.points"]);
  await writeFile(file, markdown.replace("{ label: 要点, text: 第一条 }, ", ""));
  assert.deepEqual((await inspect()).diagnostics.map(({ field }) => field), ["locales.zh.points"]);
  await writeFile(file, markdown.replace("{ label: 操作, text: 二つ目 }", "{ label: 操作, text: 二つ目 }, { label: 公開, text: 三つ目 }"));
  assert.deepEqual((await inspect()).diagnostics.map(({ field }) => field), ["locales"]);

  await writeFile(file, markdown.replace("src: ./shot.png", "src: ./shot.png\n  mobileSrc: ./phone.png"));
  assert.deepEqual((await inspect()).diagnostics.map(({ field }) => field), ["screenshot.mobileSrc"]);
  await sharp({ create: { width: 390, height: 844, channels: 3, background: "#dddddd" } }).png()
    .toFile(join(root, "src/content/projects/fixture/phone.png"));
  const valid = await inspect();
  assert.deepEqual(valid.diagnostics, []);
  assert.deepEqual(valid.content?.projects[0].screenshot.mobile, { width: 390, height: 844 });
});

test("reads history and credentials from the profile and checks their images", async (t) => {
  const { root } = await fixture();
  t.after(() => rm(root, { recursive: true, force: true }));
  const profile = join(root, "src/content/profile.md");
  const base = await readFile(profile, "utf8");
  const inspect = () => inspectContent(root, "2026-12-07", [identity("fixture")]);
  const career = `history:
  - period: 2026.04 –
    locales:
      ja: { title: 大学, note: 在学中, text: 学科。 }
      en: { title: University, text: Department. }
      zh: { title: 大学, text: 学科。 }
credentials:
  - badge: /credentials/aws-certified-cloud-practitioner.png
    locales:
      ja: { name: 資格, status: 取得済み }
      en: { name: Credential, status: Earned }
      zh: { name: 资格, status: 已取得 }
  - mark: SAA
    planned: true
    locales:
      ja: { name: 予定の資格, status: 予定 }
      en: { name: Planned, status: Planned }
      zh: { name: 计划资格, status: 计划 }
`;
  await writeFile(profile, base.replace("links:\n", `${career}links:\n`));
  const valid = await inspect();
  assert.deepEqual(valid.diagnostics, []);
  assert.equal(valid.content?.profile.history[0].locales.ja.note, "在学中");
  assert.deepEqual(valid.content?.profile.credentials[0].badge, { src: "/credentials/aws-certified-cloud-practitioner.png", width: 600, height: 600 });
  assert.equal(valid.content?.profile.credentials[1].planned, true);

  await writeFile(profile, base.replace("links:\n", `${career
    .replace("/credentials/aws-certified-cloud-practitioner.png", "/credentials/missing.png")
    .replace("mark: SAA", "mark: TOOLONG\n    badge: /images/outside.png")}links:\n`));
  assert.deepEqual((await inspect()).diagnostics.map(({ field }) => field),
    ["credentials[0].badge", "credentials[1]", "credentials[1].badge", "credentials[1].mark"]);
});

test("shows the career page, the entry shelf and an optional live site link", async (t) => {
  const { root, file, markdown } = await fixture();
  t.after(() => rm(root, { recursive: true, force: true }));
  const options = {
    root,
    now: new Date("2026-12-07T02:00:00Z"),
    loadBaseline: async () => ({ entries: [identity("fixture")] }),
  };
  await writeFile(file, markdown.replace("projectUrl: https://example.org/source", "projectUrl: https://example.org/source\nliveUrl: notaurl"));
  assert.deepEqual((await inspectContent(root, "2026-12-07", [identity("fixture")])).diagnostics.map(({ field }) => field), ["liveUrl"]);

  await writeFile(file, markdown.replace("projectUrl: https://example.org/source", "projectUrl: https://example.org/source\nliveUrl: https://example.org/live"));
  assert.equal(await runSite("build", [], options), 0);
  const home = await readFile(join(root, "dist/index.html"), "utf8");
  assert.match(home, /<a class="book is-main" data-id="S-01\.E-05"[^>]*href="\/library\/"/);
  assert.match(home, /<a class="book" data-id="S-01\.E-06"[^>]*href="\/about\/"/);
  assert.match(home, /class="text-link exhibit-live" href="https:\/\/example\.org\/live"/);
  const detail = await readFile(join(root, "dist/library/fixture/index.html"), "utf8");
  assert.match(detail, /data-id="S-03\.E-12"[^>]*href="https:\/\/example\.org\/live"/);
  const about = await readFile(join(root, "dist/about/index.html"), "utf8");
  assert.match(about, /<h1 class="page-title" data-id="S-04\.E-01">履歴と資格<\/h1>/);
  assert.doesNotMatch(about, /data-id="S-04\.E-0[34]"|data-id="S-04\.E-1[02]"/);
});
