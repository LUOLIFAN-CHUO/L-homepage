import { type Language, type Profile } from "../content/model.ts";

export const copy = {
  ja: {
    contact: "連絡先", home: "ホーム", mail: "メール", library: "ライブラリ", about: "紹介",
    entry: "作ったものと、整理した技術を置くライブラリです。",
    browse: "ライブラリをすべて見る", readAbout: "紹介を読む", latest: "最新の項目",
    empty: "まだ項目がありません。", count: (n: number) => `全 ${n} 件`,
    open: "このプロジェクトを見る", more: "ほかのプロジェクト",
    back: "ライブラリへ戻る", tech: "使った技術", source: "ソースを見る",
    skills: "得意な技術", links: "リンク", resume: "web 履歴書を見る", project: "プロジェクト",
    navigation: "サイト内", language: "言語", skip: "本文へ移動",
  },
  en: {
    contact: "Contact", home: "Home", mail: "Email", library: "Library", about: "About",
    entry: "A library of things I have built and techniques I have sorted out.",
    browse: "Browse the library", readAbout: "About me", latest: "LATEST",
    empty: "No items yet.", count: (n: number) => n === 1 ? "1 item" : `${n} items`,
    open: "View this project", more: "More projects",
    back: "Back to the library", tech: "BUILT WITH", source: "View source",
    skills: "SKILLS", links: "LINKS", resume: "Open my résumé", project: "Project",
    navigation: "Site navigation", language: "Language", skip: "Skip to content",
  },
  zh: {
    contact: "联系我", home: "首页", mail: "邮箱", library: "库", about: "介绍",
    entry: "这里放着我做过的东西，和整理过的技术。",
    browse: "查看全部", readAbout: "关于我", latest: "最新条目",
    empty: "还没有条目。", count: (n: number) => `共 ${n} 项`,
    open: "看这个项目", more: "更多项目",
    back: "返回库", tech: "使用的技术", source: "查看源码",
    skills: "擅长的技术", links: "链接", resume: "查看网页简历", project: "项目",
    navigation: "站内导航", language: "语言", skip: "跳到正文",
  },
};

export interface ExternalLink { label: string; url: string }

export function contactLinks(links: Profile["links"], language: Language): ExternalLink[] {
  const entries = [{ label: "GitHub", url: links.github }];
  if (links.linkedin) entries.push({ label: "LinkedIn", url: links.linkedin });
  if (links.email) entries.push({ label: copy[language].mail, url: links.email });
  return entries;
}

export function externalTarget(url: string) {
  return url.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" };
}

export function shownUrl(url: string) {
  return url.replace(/^(https?:\/\/|mailto:)/i, "");
}
