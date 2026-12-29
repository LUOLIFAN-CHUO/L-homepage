import type { Localized } from "../content/model.ts";

interface Plate {
  alt: Localized<string>;
  /** 写真の商品に付ける値札 */
  tag?: { name: Localized<string>; price: string };
}

/** 画面の幅いっぱいの口絵で見せる作品（ADR-025）。画像は public/plates/、組み方は PlateArt.astro に置く。L-Kabu だけは画像を使わず、heatmap.ts から描く */
export const plates: Record<string, Plate | undefined> = {
  "l-kabu": {
    alt: {
      ja: "銘柄ごとの四角を、買いの割合に応じて赤と緑に塗り分けたヒートマップ。数字は架空",
      en: "A heatmap of stocks, colored red to green by share of buys. The numbers are made up",
      zh: "按看涨比例涂成红绿两色的股票热力图，数字是虚构的",
    },
  },
  "l-iving": {
    alt: {
      ja: "黄色い壁の部屋に、青いソファとオレンジのランプを置いた写真。商品に「＋」が付いている",
      en: "A room with a yellow wall, a blue sofa and an orange lamp. The items for sale carry a + mark",
      zh: "黄色墙面的房间里摆着蓝色沙发和橙色台灯，商品上有「＋」",
    },
    tag: { name: { ja: "マッシュルームランプ", en: "Mushroom lamp", zh: "蘑菇台灯" }, price: "¥6,980" },
  },
  "l-lmap": {
    alt: {
      ja: "AI モデルの得点の推移。開発元ごとに色分けした折れ線",
      en: "AI model scores over time, one colored line per maker",
      zh: "AI 模型得分变化，每家公司一条彩色折线",
    },
  },
  "l-github-trending-ja": {
    alt: {
      ja: "リポジトリを 1 件ずつ紹介するカードの束。手前の 1 枚に、その日に増えたスターの数と README の冒頭がある",
      en: "A stack of repository cards. The front one shows the day’s new stars and the opening of the README",
      zh: "一摞仓库卡片，最前面一张写着当天新增的星标数和 README 开头",
    },
  },
};
