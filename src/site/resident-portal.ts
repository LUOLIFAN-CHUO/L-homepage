import type { Localized } from "../content/model.ts";

interface Person { who: string; pain: string }
interface PortalCopy {
  /** スマホの 3 画面に付ける断り。画面ごとの見出しと文は index.md の gallery に書く */
  tenant: Person & { note: string };
  support: Person & { text: string };
  /** 絵 4 枚で見せる、マニュアルを差し替える流れ */
  editor: Person & { text: string; steps: { name: string; text: string }[]; note: string };
}

/** Resident Portal の詳細で、3 人の困りごとと、流れの絵に付ける文。困りごとは課題の設定で、課題の資料にある数字と原文は載せない。流れの数字は 2026-10 のテストの記録（resident-portal の検証設計 TC-114）。「|」は折り返してよい位置で、画面には出ない（Phrases.astro）。公開用の書体に入れるため scripts/fonts.ts も読む */
export const residentPortal: Localized<PortalCopy> = {
  ja: {
    tenant: {
      who: "テナントの担当者", pain: "分厚いマニュアル。|答えは|写真や図の中。",
      note: "物件名、電話番号、マニュアルの原文は伏せています。トップの下段の 3 つは準備中です。",
    },
    support: {
      who: "管理会社の問い合わせ担当", pain: "マニュアルにある質問が、|何度も届く。",
      text: "よくある質問には、まず AI が答えます。答えられなかった質問は記録に残り、マニュアルに足りない点が分かります。",
    },
    editor: {
      who: "マニュアルの担当者", pain: "差し替えた|マニュアルは、|もう届いている？",
      text: "自分で確かめて公開すると、テナントの画面が新しい内容に変わります。",
      steps: [
        { name: "PDF を登録", text: "26 ページ" },
        { name: "AI が 1 ページずつ読む", text: "各ページを文字に起こす" },
        { name: "質問と回答の候補を作る", text: "27 件" },
        { name: "人が確かめて公開", text: "25 件を公開、|2 件は非公開" },
      ],
      note: "流れを示す図です。数字は 2026 年 10 月のテストのもので、登録から候補ができるまで約 5 分でした。",
    },
  },
  en: {
    tenant: {
      who: "Tenant staff", pain: "A thick handbook, with the answers buried in photos and diagrams.",
      note: "Building names, phone numbers and handbook text are masked. The three entries in the bottom row of the home page are not ready yet.",
    },
    support: {
      who: "Support staff at the management company", pain: "People keep asking what the handbook already says.",
      text: "The AI takes common questions first. Anything it can’t answer stays in the log and shows what the handbook is missing.",
    },
    editor: {
      who: "Handbook editors", pain: "The handbook was replaced. Are tenants seeing the new one?",
      text: "Tenants see the new version once someone has checked and published it.",
      steps: [
        { name: "Upload a PDF", text: "26 pages" },
        { name: "AI reads each page", text: "Turns every page into text" },
        { name: "AI drafts Q&As", text: "27 drafts" },
        { name: "A person checks and publishes", text: "25 published, 2 kept private" },
      ],
      note: "An illustration of the flow. The numbers come from one test in October 2026. It took about 5 minutes from upload to drafts.",
    },
  },
  zh: {
    tenant: {
      who: "租户企业的员工", pain: "手册很厚，|想找的答案|藏在照片和图里。",
      note: "楼名、电话号码和手册原文已遮盖。主页下排三个入口还在准备中。",
    },
    support: {
      who: "管理公司的客服", pain: "手册里写着的事，|还是反复有人来问。",
      text: "常见问题先由 AI 回答。没答上的留在记录里，能看出手册还缺什么。",
    },
    editor: {
      who: "手册负责人", pain: "换了新手册，|租户看到的是新版吗？",
      text: "自己确认、点了公开，租户那边才会换成新版。",
      steps: [
        { name: "上传 PDF", text: "26 页" },
        { name: "AI 逐页读取", text: "把每页转成文字" },
        { name: "生成问答候选", text: "27 条" },
        { name: "人确认后公开", text: "公开 25 条，|2 条不公开" },
      ],
      note: "流程示意图。数字来自 2026 年 10 月的一次测试，从上传到生成候选约 5 分钟。",
    },
  },
};
