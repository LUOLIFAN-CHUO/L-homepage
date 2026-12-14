import { type Language, type Profile } from "../content/model.ts";

export const copy = {
  ja: {
    contact: "連絡先", home: "ホーム", mail: "メール", library: "ポートフォリオ", about: "履歴",
    entry: "作ったものと、整理した技術を置くライブラリです。",
    browse: "ポートフォリオを見る", readAbout: "履歴と資格を見る", latest: "最新の項目",
    career: "履歴と資格", history: "履歴", credentials: "資格・受賞", certificate: "表彰状を見る",
    empty: "まだ項目がありません。", count: (n: number) => `全 ${n} 件`,
    screens: "実際の画面", enlarge: "画像を拡大", viewScreens: "実際の画面を見る", demo: "ローカルデモを開く",
    open: "このプロジェクトを見る", more: "ほかのプロジェクト",
    back: "ポートフォリオへ戻る", live: "サイトを開く", tech: "使った技術", source: "ソースを見る",
    skills: "得意な技術", links: "リンク", resume: "web 履歴書を見る", project: "プロジェクト",
    navigation: "サイト内", language: "言語", skip: "本文へ移動",
  },
  en: {
    contact: "Contact", home: "Home", mail: "Email", library: "Portfolio", about: "Career",
    entry: "A library of things I have built and techniques I have sorted out.",
    browse: "View the portfolio", readAbout: "Career & credentials", latest: "LATEST",
    career: "Career", history: "History", credentials: "Credentials", certificate: "View the certificate",
    empty: "No items yet.", count: (n: number) => n === 1 ? "1 item" : `${n} items`,
    screens: "Screenshots", enlarge: "Enlarge image", viewScreens: "View screenshots", demo: "Open local demo",
    open: "View this project", more: "More projects",
    back: "Back to the portfolio", live: "Open the live site", tech: "BUILT WITH", source: "View source",
    skills: "SKILLS", links: "LINKS", resume: "Open my résumé", project: "Project",
    navigation: "Site navigation", language: "Language", skip: "Skip to content",
  },
  zh: {
    contact: "联系我", home: "首页", mail: "邮箱", library: "作品集", about: "履历",
    entry: "这里放着我做过的东西，和整理过的技术。",
    browse: "查看作品集", readAbout: "查看履历与资格", latest: "最新条目",
    career: "履历与资格", history: "履历", credentials: "资格与获奖", certificate: "查看奖状",
    empty: "还没有条目。", count: (n: number) => `共 ${n} 项`,
    screens: "实机画面", enlarge: "放大查看", viewScreens: "查看实机画面", demo: "打开本地演示",
    open: "看这个项目", more: "更多项目",
    back: "返回作品集", live: "打开网站", tech: "使用的技术", source: "查看源码",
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
