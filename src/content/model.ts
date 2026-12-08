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

export interface Project extends ProjectIdentity {
  publishedOn: string;
  projectUrl: string;
  technologies: string[];
  locales: Localized<{ name: string; tagline: string }>;
  body: Localized<string>;
  screenshot: {
    alt: Localized<string>;
    width: number;
    height: number;
  };
}

export interface Profile {
  displayName: string;
  locales: Localized<{ role: string }>;
  skills: string[];
  links: {
    github: string;
    linkedin?: string;
    email?: string;
    platforms: { label: string; url: string }[];
    resume?: string;
  };
}

export interface SiteContent {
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
