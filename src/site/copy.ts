import { type Language, type Profile } from "../content/model.ts";

export const copy = {
  ja: {
    contact: "連絡先", home: "ホーム", mail: "メール", library: "ポートフォリオ", about: "履歴",
    entry: "手がけたアプリと開発の工夫を紹介します。",
    browse: "プロジェクト一覧を見る", readAbout: "履歴と資格を見る", latest: "最近のプロジェクト", nextWork: "次の作品を見せる",
    career: "履歴と資格", history: "履歴", credentials: "資格・受賞", certificate: "表彰状を見る",
    empty: "公開中のプロジェクトはありません。", count: (n: number) => `全 ${n} 件`,
    screens: "画面例", enlarge: "画像を拡大する", viewScreens: "詳細と画面を見る", demo: "ローカルデモを開く",
    open: "プロジェクトの詳細を見る", more: "ほかのプロジェクト",
    back: "ポートフォリオに戻る", live: "実際に試す", tech: "使用技術", source: "ソースコード", closed: "アプリとソースコードは非公開",
    skills: "得意な技術", links: "リンク", resume: "Web 履歴書を見る", project: "プロジェクト",
    navigation: "メインナビゲーション", language: "言語切り替え", skip: "本文へ移動",
  },
  en: {
    contact: "Contact", home: "Home", mail: "Email", library: "Portfolio", about: "Career",
    entry: "A library of things I have built and techniques I have sorted out.",
    browse: "Browse projects on this site", readAbout: "Career & credentials", latest: "LATEST", nextWork: "Show the next project",
    career: "Career", history: "History", credentials: "Credentials", certificate: "View the certificate",
    empty: "No items yet.", count: (n: number) => n === 1 ? "1 item" : `${n} items`,
    screens: "Screenshots", enlarge: "Enlarge image", viewScreens: "View details", demo: "Open local demo",
    open: "View this project", more: "More projects",
    back: "Back to the portfolio", live: "Try it live", tech: "BUILT WITH", source: "Source code", closed: "The app and source code are private",
    skills: "SKILLS", links: "LINKS", resume: "Open my résumé", project: "Project",
    navigation: "Site navigation", language: "Language", skip: "Skip to content",
  },
  zh: {
    contact: "联系我", home: "首页", mail: "邮箱", library: "作品集", about: "履历",
    entry: "这里放着我做过的东西，和整理过的技术。",
    browse: "查看本站作品列表", readAbout: "查看履历与资格", latest: "最新条目", nextWork: "看下一个作品",
    career: "履历与资格", history: "履历", credentials: "资格与获奖", certificate: "查看奖状",
    empty: "还没有条目。", count: (n: number) => `共 ${n} 项`,
    screens: "实机截图", enlarge: "放大查看", viewScreens: "详情与截图", demo: "打开本地演示",
    open: "看这个项目", more: "更多项目",
    back: "返回作品集", live: "在线试用", tech: "使用的技术", source: "源码", closed: "应用和源码不公开",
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
