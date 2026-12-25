import { createHash } from "node:crypto";
import { lstat, readFile, readdir } from "node:fs/promises";
import { dirname, extname, join, posix } from "node:path";
import sharp from "sharp";
import { isAlias, parseDocument, visit } from "yaml";
import {
  bodySections, figureSets, identity, languages, localized, parseSections, pointRange, publicImagePattern, slugPattern, validPublishedOn,
  type ArchiveCard, type Credential, type FigureSet, type HistoryEntry, type Profile, type PublicImage, type Project, type ProjectIdentity, type ProjectPoint, type SiteContent,
} from "./model.ts";

type Fields = Record<string, unknown>;
export interface Diagnostic {
  file: string;
  field: string;
  message: string;
}

interface ContentProject {
  data: Project;
  image: Buffer;
  mobileImage?: Buffer;
  galleryImages: Buffer[];
}

const formatError = "内容格式无法解析。";
const fileError = "无法读取内容文件。";
const sourceRoot = "src/content";
const profileFile = `${sourceRoot}/profile.md`;
const projectFile = /^src\/content\/projects\/[^/]+\/index\.md$/;
const archiveFile = /^src\/content\/archives\/([a-z0-9-]+)\/index\.md$/;
const languageLabels = { ja: "日语", en: "英语", zh: "中文" };
const imageFormats: Record<string, string | undefined> = {
  ".png": "png", ".jpg": "jpeg", ".jpeg": "jpeg", ".webp": "webp",
};

function fields(value: unknown): value is Fields {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseMarkdown(text: string): { data: Fields; body: string } {
  const match = /^---\n([\s\S]*?)\n---(?:\n|$)([\s\S]*)$/.exec(text.replaceAll("\r\n", "\n"));
  if (!match) throw new Error(formatError);
  const document = parseDocument(match[1], { version: "1.2", uniqueKeys: true });
  if (document.errors.length || document.warnings.length) throw new Error(formatError);
  visit(document, { Alias(_, node) { if (isAlias(node)) throw new Error(formatError); } });
  const data: unknown = document.toJS();
  if (!fields(data)) throw new Error(formatError);
  return { data, body: match[2] };
}

function absoluteHttp(value: string): boolean {
  if (!/^https?:\/\//i.test(value) || /[\x00-\x1f\x7f\\]/.test(value)) return false;
  try {
    const url = new URL(value);
    return Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

function mailto(value: string): boolean {
  try {
    const address = decodeURIComponent(value);
    return /^mailto:[^@\s,;?<>#\x00-\x1f\x7f]+@[^@\s,;?<>#\x00-\x1f\x7f]+$/i.test(address);
  } catch {
    return false;
  }
}

function validate(file: string, diagnostics: Diagnostic[]) {
  const issue = (field: string, message: string) => diagnostics.push({ file, field, message });
  const incorrect = (path: string, expected: string) => issue(path, `字段类型不正确，应为 ${expected}。`);
  function object(value: unknown, path: string, keys: readonly string[], label = path): Fields | undefined {
    if (value === undefined) issue(path, `${label}不能为空。`);
    else if (!fields(value)) incorrect(path || "$format", "object");
    else {
      for (const key of Object.keys(value)) {
        if (!keys.includes(key)) incorrect(path ? `${path}.${key}` : key, "已定义字段");
      }
      return value;
    }
  }
  function string(value: unknown, path: string, label: string, message = `${label}不能为空。`): string {
    if (value === undefined || typeof value === "string" && !value.trim()) issue(path, message);
    else if (typeof value !== "string") incorrect(path, "string");
    else return value.trim();
    return "";
  }
  function translatedLabel(value: unknown, path: string, label: string) {
    if (!fields(value)) {
      const shared = string(value, path, label);
      return localized(() => shared);
    }
    object(value, path, languages);
    return localized((lang) => string(value[lang], `${path}.${lang}`, languageLabels[lang] + label));
  }
  function array(value: unknown, path: string): unknown[] | undefined {
    if (value === undefined) issue(path, `${path}不能为空。`);
    else if (!Array.isArray(value)) incorrect(path, "array");
    else return value;
  }
  function strings(value: unknown, path: string, label: string): string[] {
    const message = `${label}至少填写一项，且每项不能为空。`;
    if (value === undefined || Array.isArray(value) && !value.length) {
      issue(path, message);
      return [];
    }
    return array(value, path)?.map((item, index) => string(item, `${path}[${index}]`, label, message)) ?? [];
  }
  function url(value: unknown, path: string, label: string): string {
    const message = `${label}必须是有效的 HTTP(S) URL。`;
    const candidate = string(value, path, label, message);
    if (candidate && (!absoluteHttp(candidate) || typeof value === "string" && /[\x00-\x1f\x7f]/.test(value))) {
      issue(path, message);
    }
    return candidate;
  }
  function version(value: unknown) {
    if (value === undefined) issue("schemaVersion", "版本号不能为空。");
    else if (value !== 1) incorrect("schemaVersion", "integer 1");
  }
  return { issue, object, string, translatedLabel, array, strings, url, version };
}

async function readImage(root: string, source: string, input: string) {
  const normalized = input.replace(/^\.\//, "");
  const extension = imageFormats[extname(normalized).toLowerCase()];
  if (!extension || posix.isAbsolute(normalized) || /[:\\\x00-\x1f\x7f]/.test(normalized)) throw new Error();
  const segments = normalized.split("/");
  if (segments.some((part) => !part || part === "." || part === "..")) throw new Error();
  let path = join(root, dirname(source));
  for (const [index, segment] of segments.entries()) {
    path = join(path, segment);
    const stat = await lstat(path);
    const expected = index === segments.length - 1 ? stat.isFile() : stat.isDirectory();
    if (!expected || stat.isSymbolicLink()) throw new Error();
  }
  const image = await readFile(path);
  const decoder = sharp(image, { limitInputPixels: 50_000_000 });
  const meta = await decoder.metadata();
  if (meta.format !== extension || !meta.width || !meta.height) throw new Error();
  await decoder.stats();
  const sideways = meta.orientation !== undefined && meta.orientation >= 5;
  return { image, width: sideways ? meta.height : meta.width, height: sideways ? meta.width : meta.height };
}

async function readArchive(
  root: string, file: string, slug: string, raw: Fields, text: string, diagnostics: Diagnostic[],
): Promise<{ data: ArchiveCard; image: Buffer } | undefined> {
  const v = validate(file, diagnostics);
  v.object(raw, "", ["name", "label", "cover", "alt"]);
  const name = v.string(raw.name, "name", "名称");
  const label = v.string(raw.label, "label", "类型");
  const descriptions = v.object(raw.alt, "alt", languages, "插画说明");
  const alt = localized((lang) => descriptions ? v.string(descriptions[lang], `alt.${lang}`, `${languageLabels[lang]}插画说明`) : "");
  const sections = parseSections(text);
  if (!sections) v.issue("$format", formatError);
  const body = localized((lang) => sections ? v.string(sections[lang], `body.${lang}`, `${languageLabels[lang]}简介`) : "");
  const src = v.string(raw.cover, "cover", "插画");
  if (!src) return;
  try {
    const { image, width, height } = await readImage(root, file, src);
    return { data: { slug, name, label, body, cover: { width, height, alt } }, image };
  } catch {
    v.issue("cover", `缺少可读取的插画：${src}。`);
  }
}

async function readProject(
  root: string, file: string, raw: Fields, text: string, today: string, diagnostics: Diagnostic[],
): Promise<ContentProject | undefined> {
  const before = diagnostics.length;
  const v = validate(file, diagnostics);
  v.object(raw, "", ["schemaVersion", "slug", "kind", "status", "publishedOn", "unlisted", "cardLabel", "projectUrl", "liveUrl", "technologies", "screenshot", "gallery", "figures", "locales"]);
  v.version(raw.schemaVersion);

  const slug = v.string(raw.slug, "slug", "标识名");
  if (slug && (raw.slug !== slug || !slugPattern.test(slug))) v.issue("slug", "标识名只能包含小写英文字母、数字和连字符。");
  else if (slug && identity(slug).sourcePath !== file) v.issue("slug", "标识名必须与所在目录一致。");
  const kind = v.string(raw.kind, "kind", "类型");
  if (kind && raw.kind !== "project") v.issue("kind", "首版仅支持 project 类型。");
  const status = v.string(raw.status, "status", "发布状态");
  if (status === "draft") v.issue("status", "不支持草稿状态；内容目录中的条目均参与检查和发布。");
  else if (status && raw.status !== "published") v.issue("status", "首版尚不支持结束公开，请保留条目并使用修改流程。");

  const publishedOn = v.string(raw.publishedOn, "publishedOn", "公开日期");
  if (publishedOn && (raw.publishedOn !== publishedOn || !validPublishedOn(publishedOn, today))) {
    v.issue("publishedOn", `公开日期必须是有效的 YYYY-MM-DD，且不得晚于 ${today}。`);
  }
  if (raw.unlisted !== undefined && typeof raw.unlisted !== "boolean") v.issue("unlisted", "字段类型不正确，应为 boolean。");
  const unlisted = raw.unlisted === true;
  const cardLabel = raw.cardLabel === undefined ? undefined : v.translatedLabel(raw.cardLabel, "cardLabel", "项目标签");
  const gallery: NonNullable<Project["gallery"]> = [];
  const galleryImages: Buffer[] = [];
  const slides = optionalArray(raw.gallery, "gallery", v);
  if (raw.gallery !== undefined && !slides.length) v.issue("gallery", "实机图集至少需要一张图片。");
  for (const [index, slide] of slides.entries()) {
    const path = `gallery[${index}]`;
    const item = v.object(slide, path, ["src", "label", "caption"]);
    if (!item) continue;
    const translate = (key: "label" | "caption") => {
      const values = v.object(item[key], `${path}.${key}`, languages);
      return localized((lang) => values ? v.string(values[lang], `${path}.${key}.${lang}`, languageLabels[lang]) : "");
    };
    const label = translate("label");
    const caption = translate("caption");
    const src = v.string(item.src, `${path}.src`, "实机截图");
    if (!src) continue;
    try {
      const { image, width, height } = await readImage(root, file, src);
      gallery.push({ label, caption, width, height });
      galleryImages.push(image);
    } catch {
      v.issue(`${path}.src`, `缺少可读取的实机截图：${src}。`);
    }
  }
  const figuresName = raw.figures === undefined ? undefined : v.string(raw.figures, "figures", "图解");
  const figures = (Object.keys(figureSets) as FigureSet[]).find((name) => name === figuresName);
  if (figuresName && !figures) v.issue("figures", `没有名为 ${figuresName} 的图解。`);
  else if (figures && slides.length !== figureSets[figures]) v.issue("figures", `图解 ${figures} 需要 ${figureSets[figures]} 张实机截图，当前为 ${slides.length} 张。`);
  const projectUrl = (slides.length || figuresName) && raw.projectUrl === undefined
    ? undefined : v.url(raw.projectUrl, "projectUrl", "项目链接");
  const liveUrl = raw.liveUrl === undefined ? undefined : v.url(raw.liveUrl, "liveUrl", "网站链接");
  const technologies = v.strings(raw.technologies, "technologies", "使用的技术");
  const rawLocales = v.object(raw.locales, "locales", languages, "语言内容");
  const pointCounts = new Set<number>();
  const locales = localized((language) => {
    const path = `locales.${language}`;
    const entry = rawLocales && v.object(rawLocales[language], path, ["name", "tagline", "points"], `${languageLabels[language]}语言内容`);
    const label = `${languageLabels[language]}要点`;
    const count = `${label}需要 ${pointRange.min} 到 ${pointRange.max} 条。`;
    let points: ProjectPoint[] = [];
    if (entry) {
      if (entry.points === undefined) v.issue(`${path}.points`, count);
      else {
        const list = v.array(entry.points, `${path}.points`);
        if (list && (list.length < pointRange.min || list.length > pointRange.max)) v.issue(`${path}.points`, count);
        else if (list) pointCounts.add(list.length);
        points = list?.flatMap((value, index) => {
          const item = v.object(value, `${path}.points[${index}]`, ["label", "text"], label);
          return item ? [{
            label: v.string(item.label, `${path}.points[${index}].label`, `${label}的标题`),
            text: v.string(item.text, `${path}.points[${index}].text`, `${label}的内容`),
          }] : [];
        }) ?? [];
      }
    }
    return {
      name: entry ? v.string(entry.name, `${path}.name`, `${languageLabels[language]}名称`) : "",
      tagline: entry ? v.string(entry.tagline, `${path}.tagline`, `${languageLabels[language]}简介`) : "",
      points,
    };
  });
  if (pointCounts.size > 1) v.issue("locales", "三种语言的要点条数必须相同。");

  const sections = parseSections(text);
  if (!sections) v.issue("$format", formatError);
  const body = localized((language) => {
    const text = sections?.[language];
    // 見出しだけで中身の無い節があれば、本文の不足として扱う
    const filled = text === undefined || bodySections(text).every(({ paragraphs }) => paragraphs.length);
    return sections ? v.string(filled ? text : "", `body.${language}`, `${languageLabels[language]}正文`) : "";
  });

  if (raw.screenshot === undefined) v.issue("screenshot.src", "缺少可读取的项目截图：未指定。");
  const screenshot = raw.screenshot === undefined ? undefined : v.object(raw.screenshot, "screenshot", ["src", "mobileSrc", "alt"]);
  const alt = screenshot && v.object(screenshot.alt, "screenshot.alt", languages, "截图说明");
  const descriptions = localized((language) =>
    alt ? v.string(alt[language], `screenshot.alt.${language}`, `${languageLabels[language]}截图说明`) : "");
  const imagePath = screenshot
    ? v.string(screenshot.src, "screenshot.src", "项目截图", "缺少可读取的项目截图：未指定。")
    : "";
  let decoded: Awaited<ReturnType<typeof readImage>> | undefined;
  if (imagePath) {
    try {
      if (imagePath !== screenshot?.src) throw new Error();
      decoded = await readImage(root, file, imagePath);
    } catch {
      v.issue("screenshot.src", `缺少可读取的项目截图：${imagePath}。`);
    }
  }
  let mobile: Awaited<ReturnType<typeof readImage>> | undefined;
  if (screenshot && screenshot.mobileSrc !== undefined) {
    const mobilePath = v.string(screenshot.mobileSrc, "screenshot.mobileSrc", "手机截图", "缺少可读取的手机截图：未指定。");
    if (mobilePath) {
      try {
        if (mobilePath !== screenshot.mobileSrc) throw new Error();
        mobile = await readImage(root, file, mobilePath);
      } catch {
        v.issue("screenshot.mobileSrc", `缺少可读取的手机截图：${mobilePath}。`);
      }
    }
  }
  if (diagnostics.length !== before || !decoded) return;
  const { image, width, height } = decoded;
  return {
    data: { ...identity(slug), publishedOn, unlisted, cardLabel, projectUrl, ...(gallery.length ? { gallery } : {}), ...(figures ? { figures } : {}), ...(liveUrl ? { liveUrl } : {}), technologies, locales, body,
      screenshot: { alt: descriptions, width, height,
        ...(mobile ? { mobile: { width: mobile.width, height: mobile.height } } : {}) } },
    image,
    mobileImage: mobile?.image,
    galleryImages,
  };
}

type Validator = ReturnType<typeof validate>;

/** 任意の配列。書かれていなければ空として扱う */
function optionalArray(value: unknown, path: string, v: Validator): unknown[] {
  return value === undefined ? [] : v.array(value, path) ?? [];
}

function readHistory(value: unknown, v: Validator): HistoryEntry[] {
  return optionalArray(value, "history", v).flatMap((item, index) => {
    const path = `history[${index}]`;
    const entry = v.object(item, path, ["period", "project", "locales"]);
    if (!entry) return [];
    const period = v.string(entry.period, `${path}.period`, "期间");
    const project = entry.project === undefined ? undefined : v.string(entry.project, `${path}.project`, "作品标识名");
    const rawLocales = v.object(entry.locales, `${path}.locales`, languages, "语言内容");
    const locales = localized((language) => {
      const at = `${path}.locales.${language}`;
      const local = rawLocales && v.object(rawLocales[language], at, ["title", "text", "note"], `${languageLabels[language]}语言内容`);
      if (!local) return { title: "", text: "" };
      const note = local.note === undefined ? undefined : v.string(local.note, `${at}.note`, `${languageLabels[language]}标签`);
      return {
        title: v.string(local.title, `${at}.title`, `${languageLabels[language]}名称`),
        text: v.string(local.text, `${at}.text`, `${languageLabels[language]}说明`),
        ...(note ? { note } : {}),
      };
    });
    return [{ period, project, locales }];
  });
}

function publicImage(value: unknown, path: string, v: Validator): PublicImage | undefined {
  if (value === undefined) return;
  const src = v.string(value, path, "图片路径");
  if (src && !publicImagePattern.test(src)) v.issue(path, "图片路径必须是 /credentials/ 下的 png、webp 或 jpg 文件。");
  return { src, width: 0, height: 0 };
}

function readCredentials(value: unknown, v: Validator): Credential[] {
  return optionalArray(value, "credentials", v).flatMap((item, index) => {
    const path = `credentials[${index}]`;
    const entry = v.object(item, path, ["mark", "badge", "certificate", "planned", "locales"]);
    if (!entry) return [];
    const mark = entry.mark === undefined ? undefined : v.string(entry.mark, `${path}.mark`, "印的文字");
    if (mark && Array.from(mark).length > 4) v.issue(`${path}.mark`, "印的文字最多 4 个字符。");
    const badge = publicImage(entry.badge, `${path}.badge`, v);
    const certificate = publicImage(entry.certificate, `${path}.certificate`, v);
    if ([mark, badge, certificate].filter(Boolean).length !== 1) v.issue(path, "mark、badge、certificate 必须且只能填写一项。");
    if (entry.planned !== undefined && typeof entry.planned !== "boolean") v.issue(`${path}.planned`, "字段类型不正确，应为 boolean。");
    const rawLocales = v.object(entry.locales, `${path}.locales`, languages, "语言内容");
    const locales = localized((language) => {
      const at = `${path}.locales.${language}`;
      const local = rawLocales && v.object(rawLocales[language], at, ["name", "status"], `${languageLabels[language]}语言内容`);
      return local ? {
        name: v.string(local.name, `${at}.name`, `${languageLabels[language]}名称`),
        status: v.string(local.status, `${at}.status`, `${languageLabels[language]}状态`),
      } : { name: "", status: "" };
    });
    return [{ ...(mark ? { mark } : {}), ...(badge ? { badge } : {}), ...(certificate ? { certificate } : {}), planned: entry.planned === true, locales }];
  });
}

/** 資格の画像が public/ にあり、読める画像かを確かめ、幅と高さを入れる */
async function readPublicImages(
  root: string, credentials: Credential[], diagnostics: Diagnostic[], addHash: (name: string, bytes: Buffer) => void,
) {
  for (const [index, credential] of credentials.entries()) {
    for (const field of ["badge", "certificate"] as const) {
      const image = credential[field];
      if (!image || !publicImagePattern.test(image.src)) continue;
      try {
        const path = join(root, "public", image.src);
        const stat = await lstat(path);
        if (!stat.isFile() || stat.isSymbolicLink()) throw new Error();
        const bytes = await readFile(path);
        addHash(image.src, bytes);
        const meta = await sharp(bytes, { limitInputPixels: 50_000_000 }).metadata();
        if (meta.format !== imageFormats[extname(image.src).toLowerCase()] || !meta.width || !meta.height) throw new Error();
        image.width = meta.width;
        image.height = meta.height;
      } catch {
        diagnostics.push({ file: profileFile, field: `credentials[${index}].${field}`, message: "无法读取图片文件。" });
      }
    }
  }
}

function readProfile(raw: Fields, body: string, diagnostics: Diagnostic[], found: Credential[] = []): Profile | undefined {
  const before = diagnostics.length;
  const v = validate(profileFile, diagnostics);
  if (body.trim()) v.issue("$format", formatError);
  v.object(raw, "", ["schemaVersion", "displayName", "locales", "skills", "history", "credentials", "links"]);
  v.version(raw.schemaVersion);
  const displayName = v.string(raw.displayName, "displayName", "显示名");
  const skills = v.strings(raw.skills, "skills", "擅长的技术");
  const rawLocales = v.object(raw.locales, "locales", languages, "语言内容");
  const locales = localized((language) => {
    const path = `locales.${language}`;
    const entry = rawLocales && v.object(rawLocales[language], path, ["role"], `${languageLabels[language]}语言内容`);
    return { role: entry ? v.string(entry.role, `${path}.role`, `${languageLabels[language]}定位`) : "" };
  });

  const history = readHistory(raw.history, v);
  const credentials = readCredentials(raw.credentials, v);
  // 画像の検査は、ほかの欄に誤りがあっても行い、誤りをまとめて返す
  found.push(...credentials);

  const links = v.object(raw.links, "links", ["github", "linkedin", "email", "platforms", "resume"], "链接");
  if (!links) return;
  const github = v.url(links.github, "links.github", "GitHub 链接");
  const linkedin = links.linkedin === undefined ? undefined : v.url(links.linkedin, "links.linkedin", "LinkedIn 链接");
  const resume = links.resume === undefined ? undefined : v.url(links.resume, "links.resume", "网页简历链接");
  let email: string | undefined;
  if (links.email !== undefined) {
    const message = "邮箱链接必须是有效的 mailto 地址。";
    email = v.string(links.email, "links.email", "邮箱链接", message);
    if (email && (!mailto(email) || typeof links.email === "string" && /[\x00-\x1f\x7f]/.test(links.email))) {
      v.issue("links.email", message);
    }
  }
  const platforms = v.array(links.platforms, "links.platforms")?.flatMap((value, index) => {
    const path = `links.platforms[${index}]`;
    const entry = v.object(value, path, ["label", "url"]);
    return entry ? [{
      label: v.translatedLabel(entry.label, `${path}.label`, "技术平台名称"),
      url: v.url(entry.url, `${path}.url`, "技术平台链接"),
    }] : [];
  }) ?? [];

  if (diagnostics.length === before) {
    return { displayName, locales, skills, history, credentials, links: { github, platforms, linkedin, email, resume } };
  }
}

async function markdownFiles(root: string, directory: string, diagnostics: Diagnostic[]): Promise<string[]> {
  const paths: string[] = [];
  try {
    if (!(await lstat(join(root, directory))).isDirectory()) throw new Error();
    const entries = await readdir(join(root, directory), { withFileTypes: true });
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name, "en"))) {
      const path = `${directory}/${entry.name}`;
      if (entry.isDirectory()) paths.push(...await markdownFiles(root, path, diagnostics));
      else if (/\.mdx?$/i.test(entry.name)) paths.push(path);
      else if (entry.isSymbolicLink() && directory === `${sourceRoot}/projects`) {
        diagnostics.push({ file: path, field: "$file", message: fileError });
      }
    }
  } catch {
    diagnostics.push({ file: directory, field: "$file", message: fileError });
  }
  return paths;
}

export function missingPublishedProjects(current: ProjectIdentity[], published: ProjectIdentity[]): Diagnostic[] {
  const bySlug = new Map(current.map((entry) => [entry.slug, entry]));
  return published.flatMap((prior) => {
    const entry = bySlug.get(prior.slug);
    if (entry?.sourcePath === prior.sourcePath && languages.every((language) => entry.urls[language] === prior.urls[language])) return [];
    return [{ file: prior.sourcePath, field: "slug", message: `已公开条目的标识名和 URL 不可更改或删除：${prior.slug}。` }];
  });
}

export async function inspectContent(root: string, today: string, published: ProjectIdentity[] = []) {
  const diagnostics: Diagnostic[] = [];
  const files = await markdownFiles(root, sourceRoot, diagnostics);
  const profileCount = files.filter((file) => /\/profile\.md$/.test(file)).length;
  if (profileCount !== 1 || !files.includes(profileFile)) {
    diagnostics.push({ file: profileFile, field: "$profile", message: "个人介绍必须且只能有一份。" });
  }
  const projects: ContentProject[] = [];
  const archives: { data: ArchiveCard; image: Buffer }[] = [];
  const slugClaims = new Map<string, string[]>();
  const hash = createHash("sha256");
  const addHash = (name: string, bytes: Buffer) =>
    hash.update(JSON.stringify([name, createHash("sha256").update(bytes).digest("hex")]));
  let profile: Profile | undefined;
  for (const file of files) {
    const archive = archiveFile.exec(file);
    if (file !== profileFile && !projectFile.test(file) && !archive) {
      diagnostics.push({ file, field: "$format", message: formatError });
      continue;
    }
    let buffer: Buffer;
    try {
      if (!(await lstat(join(root, file))).isFile()) throw new Error();
      buffer = await readFile(join(root, file));
    } catch {
      diagnostics.push({ file, field: "$file", message: fileError });
      continue;
    }
    addHash(file, buffer);
    let markdown: ReturnType<typeof parseMarkdown>;
    try {
      markdown = parseMarkdown(new TextDecoder("utf-8", { fatal: true }).decode(buffer));
    } catch {
      diagnostics.push({ file, field: "$format", message: formatError });
      continue;
    }
    if (file === profileFile) {
      const credentials: Credential[] = [];
      profile = readProfile(markdown.data, markdown.body, diagnostics, credentials);
      await readPublicImages(root, credentials, diagnostics, addHash);
      continue;
    }
    if (archive) {
      const card = await readArchive(root, file, archive[1], markdown.data, markdown.body, diagnostics);
      if (card) {
        addHash(`archive:${card.data.slug}`, card.image);
        archives.push(card);
      }
      continue;
    }
    const rawSlug = markdown.data.slug;
    if (typeof rawSlug === "string" && slugPattern.test(rawSlug.trim())) {
      const slug = rawSlug.trim();
      const claims = slugClaims.get(slug) ?? [];
      claims.push(file);
      slugClaims.set(slug, claims);
    }
    const project = await readProject(root, file, markdown.data, markdown.body, today, diagnostics);
    if (project) {
      projects.push(project);
      addHash(project.data.slug, project.image);
      project.galleryImages.forEach((image, index) => addHash(`${project.data.slug}:gallery:${index}`, image));
      if (project.mobileImage) addHash(`${project.data.slug}:mobile`, project.mobileImage);
    }
  }
  for (const [slug, claims] of slugClaims) {
    if (claims.length < 2) continue;
    for (const file of claims) diagnostics.push({ file, field: "slug", message: `标识名重复：${slug}。` });
  }
  const claimedIdentities = [...slugClaims].flatMap(([slug, claims]) => {
    const entry = identity(slug);
    return claims.includes(entry.sourcePath) ? [entry] : [];
  });
  diagnostics.push(...missingPublishedProjects(claimedIdentities, published));
  profile?.history.forEach(({ project }, index) => {
    if (project && (!claimedIdentities.some(({ slug }) => slug === project) ||
      projects.some(({ data }) => data.slug === project && data.unlisted))) {
      diagnostics.push({ file: profileFile, field: `history[${index}].project`, message: `履历需要引用作品列表中的项目：${project}。` });
    }
  });
  diagnostics.sort((a, b) => a.file.localeCompare(b.file, "en") || a.field.localeCompare(b.field, "en"));
  const content: SiteContent | undefined = !diagnostics.length && profile
    ? { profile, archives: archives.map(({ data }) => data), projects: projects.map(({ data }) => data) }
    : undefined;
  return { diagnostics, content, projects, archives, digest: hash.digest("hex") };
}
