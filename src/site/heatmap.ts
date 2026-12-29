import type { Localized } from "../content/model.ts";

export interface Stock { name: Localized<string>; up: number; volume: number }
const stock = (ja: string, en: string, zh: string, up: number, volume: number): Stock => ({ name: { ja, en, zh }, up, volume });

/** 割合の下に出す「買い 37/50」の見出し */
export const buyLabel: Localized<string> = { ja: "買い", en: "Buy", zh: "看涨" };

/** デモの mock-data.js と同じ、架空の件数。up は最新 50 件のうちの買い */
export const stocks: Stock[] = [
  stock("トヨタ自動車", "Toyota", "丰田汽车", 37, 2738), stock("ソフトバンクG", "SoftBank", "软银集团", 21, 2210),
  stock("ソニーG", "Sony", "索尼集团", 33, 1490), stock("三菱UFJ", "MUFG", "三菱日联", 41, 1360),
  stock("任天堂", "Nintendo", "任天堂", 26, 1180), stock("東エレク", "Tokyo Electron", "东京电子", 30, 960),
  stock("アドバンテ", "Advantest", "爱德万", 18, 840), stock("三菱重工", "MHI", "三菱重工", 43, 790),
  stock("NTT", "NTT", "NTT", 35, 720), stock("ファストリ", "Fast Retailing", "迅销", 16, 510),
];

const mid = [80, 80, 82], high = [178, 56, 72], low = [31, 122, 88];
/** 50% は灰色、20% 以下と 80% 以上で満ちた色になる */
export function tone(rate: number) {
  const t = Math.min(1, Math.abs(rate - .5) / .3), end = rate >= .5 ? high : low;
  return `rgb(${mid.map((v, i) => Math.round(v + (end[i] - v) * t)).join(" ")})`;
}

/** 面積を件数にそろえ、1 つずつが正方形に近くなるように並べる */
export function squarify(items: Stock[], W: number, H: number) {
  const total = items.reduce((sum, item) => sum + item.volume, 0);
  const out: { stock: Stock; x: number; y: number; w: number; h: number }[] = [];
  const rest = items.map((item) => ({ item, area: item.volume / total * W * H }));
  let x = 0, y = 0, w = W, h = H;
  const worst = (row: typeof rest, side: number) => {
    const sum = row.reduce((t, r) => t + r.area, 0);
    return Math.max(...row.map((r) => Math.max(side * side * r.area / sum ** 2, sum ** 2 / (side * side * r.area))));
  };
  while (rest.length) {
    const side = Math.min(w, h), row = [rest.shift()!];
    while (rest.length && worst([...row, rest[0]], side) <= worst(row, side)) row.push(rest.shift()!);
    const thick = row.reduce((t, r) => t + r.area, 0) / side;
    let at = 0;
    for (const { item, area } of row) {
      const length = area / thick;
      out.push(w >= h ? { stock: item, x, y: y + at, w: thick, h: length } : { stock: item, x: x + at, y, w: length, h: thick });
      at += length;
    }
    if (w >= h) { x += thick; w -= thick; } else { y += thick; h -= thick; }
  }
  return out;
}
