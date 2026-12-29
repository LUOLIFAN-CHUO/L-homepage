import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, readdir, rm, stat, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import sharp from "sharp";
import { identity } from "../../src/content/model.ts";
import { inspectContent } from "../../src/content/read.ts";
import { runSite, stageLocalDemo } from "../../scripts/site.ts";

async function fixture() {
  const root = await mkdtemp(join(tmpdir(), "l-ibrary-test-"));
  for (const path of ["src", "public", "package.json", "astro.config.ts", "tsconfig.json"]) {
    await cp(new URL(`../../${path}`, import.meta.url), join(root, path), { recursive: true });
  }
  await symlink(new URL("../../node_modules", import.meta.url), join(root, "node_modules"), "dir");
  await rm(join(root, "src/content/projects"), { recursive: true, force: true });
  await rm(join(root, "src/content/archives"), { recursive: true, force: true });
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
  assert.match(library, /<p class="exhibit-intro"[^>]*>二つ目<\/p>/);
  assert.match(library, /href="\/library\/fixture\/"/);
  assert.doesNotMatch(library, /2026-12-06|data-id="S-02\.E-05"/);
  const home = await readFile(join(root, "dist/index.html"), "utf8");
  assert.match(home, /<article class="exhibit feature" data-id="S-01\.E-09\.1"/);
  assert.match(home, /<h3 class="item-name exhibit-name"/);
  assert.doesNotMatch(home, /data-id="S-01\.E-12"/);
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
  await writeFile(file, markdown.replace("2026-12-06", "2026-12-08").replace("English paragraphs.", "")
    .replace("status: published", 'status: published\nunlisted: "false"'));
  const result = await inspectContent(root, "2026-12-07", [identity("previous-release")]);
  assert.deepEqual(result.diagnostics.map(({ field }) => field), ["body.en", "publishedOn", "unlisted", "slug"]);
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
    project: fixture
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
  assert.equal(valid.content?.profile.history[0].project, "fixture");
  assert.deepEqual(valid.content?.profile.credentials[0].badge, { src: "/credentials/aws-certified-cloud-practitioner.png", width: 600, height: 600 });
  assert.equal(valid.content?.profile.credentials[1].planned, true);
  await writeFile(profile, base.replace("links:\n", `${career.replace("project: fixture", "project: missing")}links:\n`));
  assert.deepEqual((await inspect()).diagnostics.map(({ field }) => field), ["history[0].project"]);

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
  assert.match(home, /class="exhibit-link exhibit-live" href="https:\/\/example\.org\/live"/);
  // 「L-」に続けられる作品が無いあいだは、3 冊目はただの飾りで、猫もいない
  assert.match(home, /<span class="book-lean" aria-hidden="true"><\/span>/);
  assert.doesNotMatch(home, /class="(?:blank|cat)\b/);
  const detail = await readFile(join(root, "dist/library/fixture/index.html"), "utf8");
  assert.match(detail, /data-id="S-03\.E-12"[^>]*href="https:\/\/example\.org\/live"/);
  const about = await readFile(join(root, "dist/about/index.html"), "utf8");
  assert.match(about, /<h1 class="page-title" data-id="S-04\.E-01">履歴と資格<\/h1>/);
  assert.doesNotMatch(about, /data-id="S-04\.E-0[34]"|data-id="S-04\.E-1[02]"/);
});

test("prints listed L- projects on the blank book and seats the cat on the shelf in three languages", async (t) => {
  const { root, file, markdown } = await fixture();
  t.after(() => rm(root, { recursive: true, force: true }));
  const add = async (slug: string, name: string, extra = "") => {
    const directory = join(root, "src/content/projects", slug);
    await cp(join(file, ".."), directory, { recursive: true });
    await writeFile(join(directory, "index.md"), markdown.replace("slug: fixture", `slug: ${slug}`)
      .replace(/name: (?:試験の項目|Test project|测试项目)/g, `name: ${name}`).replace("status: published", `status: published${extra}`));
  };
  await add("l-one", "L-One");
  await add("l-two", "L-Two");
  await add("l-hidden", "L-Hidden", "\nunlisted: true");
  assert.equal(await runSite("build", [], {
    root,
    now: new Date("2026-12-07T02:00:00Z"),
    loadBaseline: async () => ({ entries: [] }),
  }), 0);
  for (const [prefix, label] of [["", "次の作品を見せる"], ["en/", "Show the next project"], ["zh/", "看下一个作品"]]) {
    const home = await readFile(join(root, `dist/${prefix}index.html`), "utf8");
    const blank = /<a class="blank" data-id="S-01\.E-13"[^>]*>/.exec(home)?.[0];
    assert.ok(blank);
    assert.match(blank, new RegExp(`href="/${prefix}library/l-one/" aria-label="L-One"`));
    const works = JSON.parse(/data-works="([^"]*)"/.exec(blank)![1].replaceAll("&quot;", '"').replaceAll("&#34;", '"'));
    assert.deepEqual(works, [
      { suffix: "One", href: `/${prefix}library/l-one/` },
      { suffix: "Two", href: `/${prefix}library/l-two/` },
    ]);
    assert.match(home, new RegExp(`<button class="cat is-asleep" type="button" aria-label="${label}" data-id="S-01\\.E-14"`));
  }
});

test("project and platform labels accept shared names or complete translations", async (t) => {
  const { root, file, markdown } = await fixture();
  t.after(() => rm(root, { recursive: true, force: true }));
  const profile = join(root, "src/content/profile.md");
  const base = await readFile(profile, "utf8");
  const inspect = () => inspectContent(root, "2026-12-14");
  await writeFile(file, markdown.replace("kind: project", "kind: project\ncardLabel: Demo"));
  await writeFile(profile, base.replace("platforms: []", `platforms:
    - { label: Qiita, url: https://example.org/articles }
    - { label: { ja: 作品, en: Work, zh: 作品 }, url: https://example.org/work }`));
  const { content } = await inspect();
  assert.deepEqual(content?.projects[0].cardLabel, { ja: "Demo", en: "Demo", zh: "Demo" });
  assert.deepEqual(content?.profile.links.platforms.map(({ label }) => label.en), ["Qiita", "Work"]);
  await writeFile(file, markdown.replace("kind: project", "kind: project\ncardLabel: { ja: 個人開発, zh: 个人开发 }"));
  assert.deepEqual((await inspect()).diagnostics.map(({ field }) => field), ["cardLabel.en"]);
});

test("rejects a body section that has a heading but no text", async (t) => {
  const { root } = await fixture();
  t.after(() => rm(root, { recursive: true, force: true }));
  const path = "src/content/projects/l-home";
  await cp(new URL("../../" + path, import.meta.url), join(root, path), { recursive: true });
  const file = join(root, path, "index.md");
  const text = await readFile(file, "utf8");
  await writeFile(file, text.replace(/(## What I did\n).*\n/, "$1"));
  const result = await inspectContent(root, "2026-12-14");
  assert.deepEqual(result.diagnostics.map(({ field }) => field), ["body.en"]);
});

test("L-home uses an illustrated cover and four localized views without shipping the local demo", async (t) => {
  const { root } = await fixture();
  t.after(() => rm(root, { recursive: true, force: true }));
  const path = "src/content/projects/l-home";
  await cp(new URL("../../" + path, import.meta.url), join(root, path), { recursive: true });
  const options = {
    root, now: new Date("2026-12-14T03:00:00Z"),
    loadBaseline: async () => ({ entries: [identity("fixture")] }),
  };
  assert.equal(await runSite("build", [], options), 0);
  for (const [prefix, label] of [["", "編集画面"], ["en/", "Editor"], ["zh/", "编辑器"]]) {
    const library = await readFile(join(root, "dist", prefix, "library/index.html"), "utf8");
    assert.match(library, /illustrated-cover/);
    assert.match(library, /href="[^"]*\/library\/l-home\/"/);
    for (const link of ["exhibit-open", "exhibit-live"]) {
      const action = library.match(new RegExp(`<a class="[^"]* ${link}"[^>]*aria-label="L-home · ([^"]+)"[^>]*>(.*?)</a>`, "s"));
      assert.ok(action && action[2].includes(action[1]), `${prefix}L-home: ${link} names the project and visible action`);
    }
    const detail = await readFile(join(root, "dist", prefix, "library/l-home/index.html"), "utf8");
    for (const page of [library, detail]) {
      assert.ok(page.includes('href="https://luolifan-chuo.github.io/L-home/"'));
    }
    assert.equal(detail.match(/<figure\b/g)?.length, 4);
    assert.match(detail, /href="https:\/\/github.com\/LUOLIFAN-CHUO\/L-home"/);
    assert.match(detail.split("</figure>")[0], /<figcaption[^>]*>[^<]*70 cm/);
    assert.match(detail, /class="detail-meta"[^>]*>(個人開発|Solo project|个人开发)</);
    assert.equal(detail.match(/<section class="note"/g)?.length, 3);
    assert.doesNotMatch(detail, /<p>## /);
    assert.ok(detail.includes(label));
    assert.doesNotMatch(detail, /\/demo\/|file:\/\/|href="undefined"|\/media\/l-home-640.webp/);
    assert.match(detail, /\/media\/l-home\/1-1280.webp/);
  }
  assert.ok(!(await readdir(join(root, "dist"))).includes("demo"));
  const file = join(root, path, "index.md");
  await writeFile(file, (await readFile(file, "utf8")).replace("./plan.webp", "../absent.webp"));
  const invalid = await inspectContent(root, "2026-12-14");
  assert.deepEqual(invalid.diagnostics.map(({ field }) => field), ["gallery[0].src"]);
});

test("Team Memory explains itself with pictures and credits Hindsight in every language", async (t) => {
  const { root } = await fixture();
  t.after(() => rm(root, { recursive: true, force: true }));
  const path = "src/content/projects/team-memory";
  await cp(new URL("../../" + path, import.meta.url), join(root, path), { recursive: true });
  const options = {
    root, now: new Date("2026-12-23T03:00:00Z"),
    loadBaseline: async () => ({ entries: [identity("fixture")] }),
  };
  assert.equal(await runSite("build", [], options), 0);
  for (const [prefix, tagline, open, closed, example, mine, state, idea] of [
    ["", "AI が知っていることは違う。", "詳細", "アプリとソースコードは非公開", "説明用の架空の例です。", "担当した改修", "今も修正を続けていて、効果の検証はこれからです。", "まだ実装していない仕組みです。"],
    ["en/", "but every AI knows something different.", "Details", "The app and source code are private", "A made-up example.", "What I changed", "I’m still making fixes, and I haven’t measured the effect yet.", "Not built yet."],
    ["zh/", "每个人的 AI 知道的却不一样。", "详情", "应用和源码不公开", "用来说明的虚构例子。", "我改造的部分", "目前还在修正，效果也还没有验证。", "还没有实现。"],
  ]) {
    const library = await readFile(join(root, "dist", prefix, "library/index.html"), "utf8");
    assert.match(library, /class="illustrated-cover"[^>]*>.*?\/media\/team-memory-640\.webp/s);
    const detail = await readFile(join(root, "dist", prefix, "library/team-memory/index.html"), "utf8");
    assert.ok(library.includes(tagline) && library.includes(`aria-label="Team Memory · ${open}"`));
    // 実画面が無いことを隠さず、例は架空、改修は修正中で効果は未検証、構想は未実装だと示し、OSS と担当を分けて見せる
    for (const text of [tagline, closed, example, mine, state, idea]) assert.ok(detail.includes(text), `${prefix}: ${text}`);
    assert.match(detail, /href="https:\/\/github\.com\/hindsightai\/hindsight" target="_blank" rel="noopener noreferrer"/);
    const description = detail.match(/<meta name="description" content="([^"]*)"/)?.[1];
    assert.ok(description?.includes(tagline) && !description.includes("\n") && description.length > tagline.length + 40);
    assert.doesNotMatch(detail, /data-id="S-03\.E-(09|12|13)"|class="gallery"/);
    // 理由の 4 枚、設計の 3 枚、更新前後の 2 枚、構想の 1 枚。絵が伝えることは文にもあるので、読み上げでは飛ばす
    const pictures = detail.match(/<svg class="picture"[^>]*>/g) ?? [];
    assert.equal(pictures.length, 10);
    for (const picture of pictures) assert.match(picture, /viewBox="[-\d. ]+" aria-hidden="true"/);
    assert.equal(detail.split('data-id="S-03.E-05"')[1].split("</ol>")[0].match(/<h3/g)?.length, 4);
    assert.equal(detail.split('data-id="S-03.E-18"')[1].split("</ul>")[0].match(/<h3/g)?.length, 3);
    assert.doesNotMatch(detail, /undefined|NaN/);
    // 構成図は見ている言語で開き、同じ言語の詳細に戻る。OSS の名前、個人のパス、認証の説明は出さない
    const diagram = `/diagrams/team-memory-${prefix.slice(0, 2) || "ja"}`;
    assert.ok(detail.includes(`href="${diagram}.html?theme=light"`) && detail.includes(`<img src="${diagram}.webp"`));
    assert.ok((await stat(join(root, "dist", `${diagram}.webp`))).size > 0);
    const page = (await readFile(join(root, "dist", `${diagram}.html`), "utf8")).replace(/[A-Za-z0-9+/=]{300,}/g, "");
    assert.ok(page.includes(`data-return-href="/${prefix}library/team-memory/"`));
    assert.doesNotMatch(page, /hindsight|\/home\/|OAuth/i);
    // 折り返し位置の印「|」を画面に出さない
    assert.doesNotMatch(detail.slice(detail.indexOf('data-id="S-03.E-05"'), detail.indexOf('data-id="S-03.E-08"')), /\|/);
  }
  const file = join(root, path, "index.md");
  const text = await readFile(file, "utf8");
  const fieldsFor = async (figures: string) => {
    await writeFile(file, text.replace("figures: team-memory", figures));
    return (await inspectContent(root, "2026-12-23")).diagnostics.map(({ field }) => field);
  };
  assert.deepEqual(await fieldsFor("figures: unknown"), ["figures"]);
  assert.deepEqual(await fieldsFor("figures: team-memory\ngallery:\n  - { src: ./cover.webp, label: { ja: a, en: a, zh: a }, caption: { ja: a, en: a, zh: a } }"), ["figures"]);
  assert.deepEqual(await fieldsFor("unlisted: false"), ["projectUrl"]);
});

test("Resident Portal tells three people's problems with masked screens and a labelled diagram", async (t) => {
  const { root } = await fixture();
  t.after(() => rm(root, { recursive: true, force: true }));
  const path = "src/content/projects/resident-portal";
  await cp(new URL("../../" + path, import.meta.url), join(root, path), { recursive: true });
  const options = {
    root, now: new Date("2026-12-26T03:00:00Z"),
    loadBaseline: async () => ({ entries: [identity("fixture")] }),
  };
  assert.equal(await runSite("build", [], options), 0);
  for (const [prefix, tagline, cover, people, masked, sample, diagram, brief, housing] of [
    ["", "答えはマニュアルにある。", "オフィスビルのマニュアルをもとに", ["テナントの担当者", "管理会社の問い合わせ担当", "マニュアルの担当者"], "マニュアルの原文は伏せています。", "画面の多くはサンプルデータ", "流れを示す図です。", "課題の設定です。", /住まい|入居者/],
    ["en/", "The answer is in the handbook.", "each office building’s handbook", ["Tenant staff", "Support staff at the management company", "Handbook editors"], "handbook text are masked.", "Most rows are sample data", "An illustration of the flow.", "come from the course brief.", /\bresidents?\b(?!-portal)/],
    ["zh/", "手册里有答案，", "写字楼的手册", ["租户企业的员工", "管理公司的客服", "手册负责人"], "手册原文已遮盖。", "画面大部分是示例数据", "流程示意图。", "来自课题设定。", /住户/],
  ] as const) {
    const library = await readFile(join(root, "dist", prefix, "library/index.html"), "utf8");
    const detail = await readFile(join(root, "dist", prefix, "library/resident-portal/index.html"), "utf8");
    assert.ok(library.includes(cover), `${prefix}: ${cover}`);
    // 遮った所、サンプルのデータ、図であること、困りごとが課題の設定であることを隠さない
    for (const text of [tagline, ...people, masked, sample, diagram, brief]) assert.ok(detail.includes(text), `${prefix}: ${text}`);
    for (const page of [library, detail]) assert.doesNotMatch(page, housing);
    const screens = detail.split('data-id="S-03.E-05"')[1].split('data-id="S-03.E-20"')[0];
    assert.equal(screens.match(/<img /g)?.length, 4);
    for (const n of [1, 2, 3, 4]) assert.match(screens, new RegExp(`href="/media/resident-portal/${n}-\\d+\\.webp" target="_blank"`));
    const flow = detail.split('data-id="S-03.E-20"')[1].split("</ol>")[0];
    assert.equal(flow.match(/<svg class="picture"[^>]*aria-hidden="true"/g)?.length, 4);
    assert.equal(flow.match(/<h3/g)?.length, 4);
    assert.doesNotMatch(detail, /undefined|NaN|class="gallery"/);
    // 折り返し位置の印「|」を画面に出さない
    assert.doesNotMatch(detail.slice(detail.indexOf('data-id="S-03.E-05"'), detail.indexOf('data-id="S-03.E-08"')), /\|/);
  }
  const file = join(root, path, "index.md");
  const text = await readFile(file, "utf8");
  await writeFile(file, text.replace(/  - src: \.\/questions\.webp\n(?: {4}.*\n)+/, ""));
  assert.deepEqual((await inspectContent(root, "2026-12-26")).diagnostics.map(({ field }) => field), ["figures"]);
});

test("local mode is preview-only and only stages the standalone L-home file when available", async (t) => {
  const base = await mkdtemp(join(tmpdir(), "l-ibrary-demo-"));
  t.after(() => rm(base, { recursive: true, force: true }));
  const root = join(base, "L-ibrary");
  const stage = join(root, ".local", "preview");
  assert.equal(await runSite("build", ["--local"], { root }), 2);
  assert.equal(await stageLocalDemo(root, stage), undefined);
  const app = join(base, "L-home/dist");
  await mkdir(app, { recursive: true });
  await writeFile(join(app, "L-home.html"), "<title>Demo</title>");
  await writeFile(join(app, "private.txt"), "private");
  await mkdir(stage, { recursive: true });
  assert.equal(await stageLocalDemo(root, stage, "https://luolifan-chuo.github.io/L-home/"), undefined);
  assert.deepEqual(await readdir(stage), []);
  assert.equal(await stageLocalDemo(root, stage), "/demo/l-home.html");
  assert.deepEqual(await readdir(join(stage, "public/demo")), ["l-home.html"]);
  assert.equal(await readFile(join(stage, "public/demo/l-home.html"), "utf8"), "<title>Demo</title>");
});

test("leads with the chosen five in order and opens the rest from small cards in all languages", async (t) => {
  const { root } = await fixture();
  t.after(() => rm(root, { recursive: true, force: true }));
  const slugs = ["ai-news-bot", "l-github-trending-ja", "l-home", "l-homepage", "l-iving", "l-kabu", "l-lmap", "resident-portal", "team-memory"];
  for (const slug of slugs) {
    const path = "src/content/projects/" + slug;
    await cp(new URL("../../" + path, import.meta.url), join(root, path), { recursive: true });
  }
  await cp(new URL("../../src/content/profile.md", import.meta.url), join(root, "src/content/profile.md"));
  const options = {
    root, now: new Date("2026-12-29T03:00:00Z"),
    loadBaseline: async () => ({ entries: [identity("l-github-trending-ja"), identity("l-homepage")] }),
  };
  assert.equal(await runSite("build", [], options), 0);
  for (const prefix of ["", "en/", "zh/"]) {
    const dir = join(root, "dist", prefix);
    const library = await readFile(join(dir, "library/index.html"), "utf8");
    const about = await readFile(join(dir, "about/index.html"), "utf8");
    assert.match(about, /<span class="credential-seal">101<\/span>/);
    const home = await readFile(join(dir, "index.html"), "utf8");
    const order = (page: string) => [...page.matchAll(/ id="project-([^"]+)"/g)].map(([, slug]) => slug);
    const chosen = ["l-kabu", "l-iving", "l-lmap", "resident-portal", "l-github-trending-ja"];
    assert.deepEqual(order(library), [...chosen, "team-memory", "l-home", "fixture", "ai-news-bot"]);
    assert.deepEqual(order(home), chosen.slice(0, 2));
    assert.equal(library.match(/<article class="exhibit plate /g)?.length, 4);
    assert.equal(library.match(/<article class="exhibit feature"/g)?.length, 1);
    assert.equal(library.match(/class="mini-card"/g)?.length, 4);
    // 口絵は見ている言語の画像を使い、絵のどこを押しても詳細へ進む
    const pictures = [...library.matchAll(/(?:src|srcset)="(\/plates\/[^"]+)"/g)].map(([, src]) => src);
    assert.equal(pictures.length, 10);
    for (const src of pictures) assert.ok((await stat(join(root, "dist", src))).size > 0, src);
    const lang = prefix.slice(0, 2) || "ja";
    for (const src of [`l-lmap/${lang}.webp`, `l-github-trending-ja/1-${lang}.webp`]) assert.ok(pictures.includes(`/plates/${src}`), src);
    for (const slug of chosen) assert.match(library, new RegExp(`<a class="exhibit-hit" href="/${prefix}library/${slug}/" tabindex="-1" aria-hidden="true">`));
    // L-Kabu の口絵は画像を使わず、広い画面用の 10 件と狭い画面用の 6 件を描く。架空であることを絵の説明と文の両方に書く
    const kabu = library.split('id="project-l-kabu"')[1].split("</li>")[0];
    assert.equal(kabu.match(/class="heat-tile"/g)?.length, 16);
    assert.equal(kabu.match(/架空|made up|虚构/g)?.length, 2);
    const [bot, portal, status] = {
      "": ["社内 Bot の Web 版開発", "個人開発", "アプリとソースコードは非公開"],
      "en/": ["Internal bot web edition", "Solo project", "The app and source code are private"],
      "zh/": ["内部机器人网页版开发", "个人开发", "应用和源码不公开"],
    }[prefix]!;
    for (const [slug, label] of [["ai-news-bot", bot], ["resident-portal", portal]] as const) {
      assert.ok(library.includes(`href="/${prefix}library/${slug}/"`));
      assert.ok(about.includes(`href="/${prefix}library/${slug}/"`));
      assert.ok(library.split(`id="project-${slug}"`)[1].split("</li>")[0].includes(label));
      const page = await readFile(join(dir, "library", slug, "index.html"), "utf8");
      assert.ok(page.includes(`href="/${prefix}library/#project-${slug}"`));
      assert.ok(page.split("/media/")[0].includes(status));
      assert.ok(page.includes(`href="/media/${slug}/1-`));
      assert.doesNotMatch(page, /data-id="S-03\.E-(09|12|13)"|\/demo\/|file:\/\//);
    }
    // 図解の作品の小さなカードは、一言ではなく何のツールかを出す
    assert.match(library.split('data-slug="team-memory"')[1].split("</a>")[0], /チームの記憶としてそろえます|one team memory|一份团队记忆/);
    assert.doesNotMatch(home, /AI News Bot|l-homepage/i);
    assert.ok(home.includes(`href="/${prefix}library/#project-l-lmap" data-id="S-01.E-12"`));
    assert.doesNotMatch(library, /l-homepage/i);
    assert.match(await readFile(join(dir, "library/l-homepage/index.html"), "utf8"), /L-homepage/);
    assert.deepEqual((await readdir(join(dir, "library"))).sort(), [...slugs, "fixture", "index.html"].sort());
    for (const [slug, live, source, figures] of [
      ["l-kabu", "https://luolifan-chuo.github.io/market-atlas-demo/", "market-atlas-demo", 4],
      ["l-iving", "https://luolifan-chuo.github.io/mello-home/", "mello-home", 4],
      ["l-lmap", "https://luolifan-chuo.github.io/model-atlas/", "model-atlas", 3],
      ["l-github-trending-ja", "https://github-trending-preview.a72228937.workers.dev/", "L-github-trending-ja", 2],
    ] as const) {
      const detail = await readFile(join(dir, "library", slug, "index.html"), "utf8");
      for (const href of [live, `https://github.com/LUOLIFAN-CHUO/${source}`]) assert.ok(detail.includes(`href="${href}"`), href);
      assert.equal(detail.match(/<figure\b/g)?.length, figures);
    }
  }
  const file = join(root, "src/content/projects/ai-news-bot/index.md");
  await writeFile(file, (await readFile(file, "utf8")).split("# zh")[0]);
  const result = await inspectContent(root, "2026-12-29");
  assert.deepEqual(result.diagnostics.map(({ field }) => field), ["body.zh"]);
});
