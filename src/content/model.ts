export const languages = ["ja", "en", "zh"] as const;
export type Language = typeof languages[number];
export type Localized<T> = Record<Language, T>;

export const languageTags: Localized<string> = { ja: "ja", en: "en", zh: "zh-Hans" };
export const slugPattern = /^[a-z0-9-]+$/;

export interface ProjectIdentity {
  slug: string;
  sourcePath: string;
  urls: Localized<string>;
}

/** 専用の部品で見せる作品。値は、その部品が使う実画面（gallery）の枚数 */
export const figureSets = { "team-memory": 0, "resident-portal": 4 } as const;
export type FigureSet = keyof typeof figureSets;

export interface ProjectPoint {
  label: string;
  text: string;
}

export interface Project extends ProjectIdentity {
  publishedOn: string;
  /** 詳細の公開 URL を保ち、入口と一覧には載せない */
  unlisted?: boolean;
  cardLabel?: Localized<string>;
  projectUrl?: string;
  /** 本機プレビューでのみ付ける。コンテンツからパスは受け取らない */
  localDemoUrl?: string;
  /** 指定時は screenshot を一覧の挿絵として使い、詳細に実画面を並べる。figures と併用すると、専用の部品が並べ方を決める */
  gallery?: {
    label: Localized<string>;
    caption: Localized<string>;
    width: number;
    height: number;
  }[];
  /** 指定時も screenshot を一覧の挿絵として使い、詳細に専用の部品を置く。gallery の枚数は figureSets に合わせる */
  figures?: FigureSet;
  /** 動いている実物の URL（任意）。あると展示と詳細に「サイトを開く」が出る */
  liveUrl?: string;
  technologies: string[];
  locales: Localized<{ name: string; tagline: string; points: ProjectPoint[] }>;
  body: Localized<string>;
  screenshot: {
    alt: Localized<string>;
    width: number;
    height: number;
    mobile?: { width: number; height: number };
  };
}

/** 一覧と入口でブラウザの枠ではなく挿絵として見せるか */
export function isIllustrated(project: Pick<Project, "gallery" | "figures">): boolean {
  return Boolean(project.gallery || project.figures);
}

/** 大きく見せる作品と、その順番。ここに無い作品は、新しい順に小さなカードで続く（ADR-025 / ADR-026） */
export const featured = ["l-kabu", "l-iving", "l-lmap", "resident-portal", "l-github-trending-ja"];
/** 入口に出す件数。featured の作品がこれに満たないときは、新しい作品で補う */
export const entryLimit = 2;
export const pointRange = { min: 2, max: 3 } as const;

/** 履歴の 1 行。期間は表示用の文字列（例: 2026.10 –）。note は「インターン」「受講中」などの短い札 */
export interface HistoryEntry {
  period: string;
  project?: string;
  locales: Localized<{ title: string; text: string; note?: string }>;
}

/** public/ に置いた画像。幅と高さは内容の検査で読み取る */
export interface PublicImage {
  src: string;
  width: number;
  height: number;
}

/** 資格・受賞の 1 件。印は mark（短い文字）か badge（公式の画像）。certificate があると表彰状を開ける幅広の 1 件になる */
export interface Credential {
  mark?: string;
  badge?: PublicImage;
  certificate?: PublicImage;
  planned: boolean;
  locales: Localized<{ name: string; status: string }>;
}

export const publicImagePattern = /^\/credentials\/[a-z0-9-]+\.(png|webp|jpe?g)$/;

export interface Profile {
  displayName: string;
  locales: Localized<{ role: string }>;
  skills: string[];
  history: HistoryEntry[];
  credentials: Credential[];
  links: {
    github: string;
    linkedin?: string;
    email?: string;
    platforms: { label: Localized<string>; url: string }[];
    resume?: string;
  };
}

/** 詳細 URL を持たず、一覧だけで読める過去の作品 */
export interface ArchiveCard {
  slug: string;
  name: string;
  label: string;
  body: Localized<string>;
  cover: { width: number; height: number; alt: Localized<string> };
}

export interface SiteContent {
  archives: ArchiveCard[];
  profile: Profile;
  projects: Project[];
}

export function localized<T>(create: (language: Language) => T): Localized<T> {
  return { ja: create("ja"), en: create("en"), zh: create("zh") };
}

export function pagePath(language: Language, path: string): string {
  return language === "ja" ? path : `/${language}${path}`;
}

export function projectPath(language: Language, slug: string): string {
  return pagePath(language, `/library/${slug}/`);
}

export function identity(slug: string): ProjectIdentity {
  return {
    slug,
    sourcePath: `src/content/projects/${slug}/index.md`,
    urls: localized((language) => projectPath(language, slug)),
  };
}

export function sortedProjects(projects: readonly Project[], language: Language): Project[] {
  const collator = new Intl.Collator(languageTags[language], { numeric: false, sensitivity: "variant" });
  return [...projects].sort((a, b) =>
    b.publishedOn.localeCompare(a.publishedOn)
    || collator.compare(a.locales[language].name, b.locales[language].name)
    || (a.slug < b.slug ? -1 : Number(a.slug !== b.slug)));
}

/** 入口と一覧に掲載する項目を、大きく見せる展示と、新しい順の小さなカードに分ける */
export function libraryOrder(projects: readonly Project[], language: Language): { exhibits: Project[]; others: Project[] } {
  const listed = sortedProjects(projects.filter((project) => !project.unlisted), language);
  const chosen = featured.flatMap((slug) => listed.find((project) => project.slug === slug) ?? []);
  const ordered = [...new Set([...chosen, ...listed])];
  const size = Math.max(chosen.length, entryLimit);
  return { exhibits: ordered.slice(0, size), others: ordered.slice(size) };
}

export function screenshotWidths(width: number): number[] {
  return [...new Set([640, 960, 1280].map((size) => Math.min(size, width)))];
}

export const mobileShotWidth = 360;

export function parseSections(body: string): Partial<Localized<string>> | null {
  const parts: Partial<Localized<string>> = {};
  let current: Language | undefined;
  let text: string[] = [];
  for (const line of body.split("\n")) {
    const heading = /^# (ja|en|zh)$/.exec(line);
    if (heading) {
      const next = heading[1] as Language;
      if (current) {
        if (languages.indexOf(next) <= languages.indexOf(current)) return null;
        parts[current] = text.join("\n").trim();
      }
      current = next;
      text = [];
    } else if (current) {
      text.push(line);
    } else if (line.trim()) {
      return null;
    }
  }
  if (current) parts[current] = text.join("\n").trim();
  return parts;
}

export function tokyoDate(now = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(now);
}

export function validPublishedOn(value: string, today: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value > today) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value;
}

export interface BodySection { heading?: string; paragraphs: string[] }

/** 本文を「## 見出し」で区切る。見出しの無い本文は 1 つの節になる。ほかの Markdown 記法は解釈しない */
export function bodySections(body: string): BodySection[] {
  return body.split(/^(?=## )/m).flatMap((part) => {
    const [, heading, text] = /^(?:## (.+)\n?)?([\s\S]*)$/.exec(part)!;
    const paragraphs = text.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);
    if (!heading && !paragraphs.length) return [];
    return [{ ...(heading ? { heading: heading.trim() } : {}), paragraphs }];
  });
}
