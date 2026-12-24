/**
 * Team Memory の絵。表紙の挿絵と同じノート、紙、台帳、朱色の線で描く。
 * 絵の中の文字は A、B、? だけにして、説明は隣の見出しと短い文に任せる。
 * 印の意味: ● はじめの前提、▲ A さんが知ったこと、■ B さんが知ったこと。点線の紙は、もう合わなくなった内容
 */
type Sign = "circle" | "triangle" | "square";

const sign = (name: Sign, x: number, y: number, r: number) => ({
  circle: `<circle class="ink" cx="${x}" cy="${y}" r="${r}"/>`,
  triangle: `<path class="ink" d="M${x} ${y - r * 1.15}l${r * 1.2} ${r * 2.1}h${-r * 2.4}Z"/>`,
  square: `<rect class="ink" x="${x - r * .92}" y="${y - r * .92}" width="${r * 1.84}" height="${r * 1.84}"/>`,
})[name];
const repeat = (count: number, draw: (i: number) => string) => Array.from({ length: count }, (_, i) => draw(i)).join("");
const dot = (x: number, y: number, r = 4) => `<circle class="ink" cx="${x}" cy="${y}" r="${r}"/>`;
const thread = (d: string, ends: [number, number][] = []) => `<g class="thread"><path d="${d}"/>${ends.map(([x, y]) => dot(x, y)).join("")}</g>`;

/** 個人のノート。A は輪で綴じ、B はゴムひもで留める */
const notebook = (owner: "A" | "B", x: number, y: number, ...signs: Sign[]) => {
  const center = owner === "A" ? 29 : 22;
  return `<g transform="translate(${x} ${y})">
    <path class="shade" d="M-6 75H64M0 79H56"/>
    <path class="paper" d="M4 0H52a4 4 0 0 1 4 4V68a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4Z"/>
    <path class="shade" d="${repeat(11, (i) => `M50 ${9 + i * 5.6}l6-4`)}"/>
    <path d="${owner === "A" ? repeat(6, (i) => `M6 ${10 + i * 10.4}c-3-5-12-4-12 0s7 4 9 2`) : "M43 0V72M47 0V72"}"/>
    ${signs.length === 1 ? sign(signs[0], center, 29, 10) : signs.map((name, i) => sign(name, center - 9 + i * 18, 30, 6.2)).join("")}
    <text x="${center}" y="60">${owner}</text>
  </g>`;
};
/** 角を折った紙 */
const sheet = (x: number, y: number, inner: string, { turn = 0, old = false, size = 1 } = {}) => `<g transform="translate(${x} ${y}) scale(${size}) rotate(${turn} 24 31)"${old ? ' class="old"' : ""}>
    <path class="paper" d="M0 0H36L48 12V62H0Z"/><path d="M36 0V12H48"/>${inner}
  </g>`;
const written = (name: Sign) => sign(name, 24, 25, 9) + '<path d="M10 44H38M10 51H30"/>';
const lines = '<path d="M10 20H28M10 28H38M10 36H34M10 44H38M10 52H24"/>';
const commits = `<path d="M15 14V48M15 38C15 28 30 32 30 22"/>${dot(15, 14)}${dot(30, 22)}${dot(15, 46)}`;
const bubble = (x: number, y: number, side: 1 | -1) => `<g transform="translate(${x} ${y}) scale(${side} 1)">
    <path class="paper" d="M4 0H38a4 4 0 0 1 4 4V19a4 4 0 0 1-4 4H22L13 31V23H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4Z"/><path d="M9 8.5H33M9 14.5H24"/>
  </g>`;
/** チームの台帳。朱色のしおりは表紙の挿絵と同じ */
const ledger = (x: number, y: number, left?: Sign, right?: Sign) => `<g transform="translate(${x} ${y})">
    <path class="shade" d="M-10 65H142M4 69H128"/>
    <path class="ink" d="M13 5L-3 58C20 53 50 55 60 62H72C82 55 112 53 135 58L119 5Z"/>
    <path class="paper" d="M66 12C56 3 34 2 15 6L3 53C26 48 54 49 66 58C78 49 106 48 129 53L117 6C98 2 76 3 66 12Z"/>
    <path d="M5 47C27 42 54 43 66 52C78 43 105 42 127 47M66 12V52"/>
    <path class="shade" d="M20 37C34 35 48 36 58 40M112 37C98 35 84 36 74 40"/>
    <path class="ribbon" d="M62 8H70V27L66 23L62 27Z"/>
    ${left ? sign(left, 37, 22, 8) : ""}${right ? sign(right, 95, 22, 8) : ""}
  </g>`;

const fork = "M130 68V82C130 106 58 88 58 113M130 82C130 106 202 88 202 113";
const scene = (body: string) => ({ box: "0 0 260 196", body });
const small = (body: string) => ({ box: "0 0 260 124", body });

export const pictures = {
  /** 1 枚の紙から、2 冊のノートに同じ前提が入る */
  same: scene(`<path d="${fork}"/>${dot(130, 82, 3.5)}${sheet(106, 6, written("circle"))}
    ${notebook("A", 30, 114, "circle")}${notebook("B", 174, 114, "circle")}`),
  /** 会話を重ねて 2 冊の中身が分かれ、元の紙は古くなる */
  drift: scene(`${sheet(106, 6, written("circle"), { old: true, turn: -7 })}
    ${[[46, 79], [6, 44], [50, 9]].map(([x, y]) => bubble(x, y, 1) + bubble(260 - x, y, -1)).join("")}
    ${notebook("A", 30, 114, "triangle")}${notebook("B", 174, 114, "square")}`),
  /** 選んだ紙だけが 1 冊の台帳に合流し、古い紙は外れる */
  align: scene(`${notebook("A", 12, 2, "triangle")}${notebook("B", 192, 2, "square")}${sheet(8, 112, written("circle"), { old: true, turn: -12, size: .9 })}
    ${thread("M99 100C99 116 130 104 130 122M161 100C161 116 130 104 130 122V140", [[99, 100], [161, 100], [130, 122]])}
    ${sheet(76, 34, written("triangle"), { turn: -7 })}${sheet(136, 34, written("square"), { turn: 7 })}${ledger(64, 124)}`),
  /** 台帳から、2 冊のノートに同じ中身が届く */
  shared: scene(`${thread(fork, [[130, 82], [58, 112], [202, 112]])}${ledger(64, 2, "triangle", "square")}
    ${notebook("A", 30, 114, "triangle", "square")}${notebook("B", 174, 114, "triangle", "square")}`),
  /** 4 枚から 1 枚だけを、朱筆で囲んで選ぶ */
  pick: small(`${[6, 68, 196].map((x, i) => sheet(x, 38, lines, { old: true, turn: [-5, 3, 5][i] })).join("")}${sheet(132, 34, written("triangle"))}
    ${thread("M140 16C108 26 106 100 148 110C200 118 212 40 178 20C164 12 142 14 128 28")}`),
  /** 推測（?）より、Commit の記録の方が重い */
  weigh: small(`<path d="M130 30V116M102 118H158M62 16L198 44M62 16L36 62M62 16L88 62M198 44L172 92M198 44L224 92"/>${dot(130, 30)}
    <g class="old"><path class="paper" d="M46 32H78a4 4 0 0 1 4 4V52a4 4 0 0 1-4 4H62L54 62V56H46a4 4 0 0 1-4-4V36a4 4 0 0 1 4-4Z"/></g><text x="62" y="49.5">?</text>
    <path class="paper" d="M30 62H94C90 74 78 79 62 79S34 74 30 62Z"/>
    ${sheet(180, 46, commits, { size: .75 })}<path class="paper" d="M166 92H230C226 104 214 109 198 109S170 104 166 92Z"/>${thread("M222 62l7 8 14-18")}`),
  /** 古い紙を、新しい紙に置きかえる */
  replace: small(`${sheet(58, 42, written("circle"), { old: true, turn: -8 })}${sheet(150, 38, written("triangle"), { turn: 4 })}
    ${thread("M90 26C104 4 146 0 164 20M164 20L163 8M164 20L152 19")}`),
  /** 2 人の記憶が食い違っている */
  conflict: { box: "28 0 204 92", body: `${notebook("A", 40, 6, "triangle")}${notebook("B", 164, 6, "circle")}${thread("M116 36H144M116 48H144M138 26L122 58")}` },
  /** 答えのもと: 古い紙と、A さんの記録が入った台帳 */
  outdated: { box: "-4 -4 60 72", body: sheet(2, 1, written("circle"), { old: true, turn: -5 }) },
  updated: { box: "-12 -2 156 74", body: ledger(0, 0, "triangle") },
};
export type PictureName = keyof typeof pictures;
