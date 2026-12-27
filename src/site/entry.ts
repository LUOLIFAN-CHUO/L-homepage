// 入口（S-01）だけの動き。motion.ts のあとに読む（最初の出場かどうかを is-entering で見るため）
import { bringCat } from "./cat.ts";
import { prepareDrawing } from "./drawing.ts";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const slot = document.querySelector<HTMLElement>("#slot")!;
const word = slot.parentElement!;
const site = slot.textContent ?? "";
// shown: いま出している語尾。resting: 展示から離れたときに戻る語尾（空白の本が名前を出しているあいだは、その作品）
let shown = site, resting = site;
let running: Animation[] = [];

// 図面の手前に収まらない作品名だけを縮め、棚や展示の位置を保つ。
const fitWord = () => {
  word.style.removeProperty("--fit");
  const width = slot.offsetWidth;
  const available = word.clientWidth;
  // 縮小後の字幅の丸め誤差に備えて、末尾に 4px 残す。
  if (available > 4 && width > available) word.style.setProperty("--fit", String((available - 4) / width));
};
new ResizeObserver(fitWord).observe(word);
document.fonts.ready.then(fitWord);

const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** 活字を 1 字ずつ落として組む。字間の詰め（カーニング）は、もとの文字の位置を測って保つ */
function compose(value: string, before: string) {
  const text = slot.firstChild!;
  const places = [...value].map((_, i) => {
    const range = document.createRange();
    range.setStart(text, i);
    range.setEnd(text, i + 1);
    return range.getBoundingClientRect().left;
  });
  const letter = (className: string, textContent: string) => Object.assign(document.createElement("span"), { className, textContent });
  const letters = [...value].map((character) => letter("slot-letter", character));
  const leaving = letter("slot-leaving", before);
  slot.replaceChildren(...letters);
  letters.forEach((element, i) => { element.style.marginLeft = `${places[i] - element.getBoundingClientRect().left}px`; });
  slot.append(leaving);
  const falling = letters.map((element, i) => element.animate([
    { opacity: 0, translate: "0 -.34em", rotate: `${i % 2 ? 5 : -5}deg` }, { opacity: 1, offset: .35 }, { opacity: 1, translate: "0 0", rotate: "0deg" },
  ], { duration: 300, delay: 70 + i * 34, easing: token("--ease-snap"), fill: "backwards" }));
  falling.at(-1)?.finished.then(() => { slot.textContent = value; }).catch(() => {});
  return [leaving.animate([{ opacity: 1, translate: "0 0" }, { opacity: 0, translate: "0 .1em" }], { duration: 90, easing: token("--ease-exit"), fill: "forwards" }), ...falling];
}

function setWord(value: string, letterByLetter = false) {
  if (value === shown) return;
  const before = shown;
  shown = value;
  for (const animation of running) animation.cancel();
  slot.textContent = value;
  fitWord();
  running = reduced.matches ? []
    : letterByLetter ? compose(value, before)
    : [slot.animate([{ opacity: 0, translate: "0 .14em" }, { opacity: 1, translate: "0 0" }], { duration: 229, easing: token("--ease-out") })];
}

for (const item of document.querySelectorAll<HTMLElement>(".entry-featured [data-suffix]")) {
  const show = () => setWord(item.dataset.suffix || site);
  item.addEventListener("mouseenter", show);
  item.addEventListener("focusin", show);
  item.addEventListener("mouseleave", () => { if (!item.contains(document.activeElement)) setWord(resting); });
  item.addEventListener("focusout", (event) => {
    if (!item.contains(event.relatedTarget as Node | null) && !item.matches(":hover")) setWord(resting);
  });
}

const drawing = prepareDrawing(document.querySelector<HTMLElement>(".entry-stage")!);

const blank = document.querySelector<HTMLAnchorElement>("a.blank");
if (blank) shelve(blank);

/** 空白の本: 触れると背に作品名が刷られ、大きな「L-」の続きも同じ名前に替わる。押すとその作品へ */
function shelve(blank: HTMLAnchorElement) {
  const works = JSON.parse(blank.dataset.works!) as { suffix: string; href: string }[];
  const label = blank.querySelector<HTMLElement>(".blank-suffix")!;
  // held: 猫が出した名前。次に猫を押すまで残す
  let index = -1, on = false, held = false, pointer = "mouse";

  const show = () => {
    on = true;
    index = (index + 1) % works.length;
    const { suffix, href } = works[index];
    label.textContent = suffix;
    blank.href = href;
    blank.setAttribute("aria-label", `L-${suffix}`);
    blank.classList.add("is-on");
    resting = suffix;
    setWord(suffix, true);
  };
  const hide = () => {
    if (!on) return;
    on = held = false;
    blank.classList.remove("is-on");
    // 展示に触れているあいだは、その名前を残す
    const mine = shown === resting;
    resting = site;
    if (mine) setWord(site);
  };

  window.addEventListener("pointerdown", (event) => {
    pointer = event.pointerType;
    if (!held && !(event.target instanceof Node && blank.contains(event.target))) hide();
  }, true);
  blank.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse" && !on) show(); });
  blank.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse" && !held && !blank.matches(":focus-visible")) hide(); });
  blank.addEventListener("focus", () => { if (!on && blank.matches(":focus-visible")) show(); });
  blank.addEventListener("blur", () => { if (!held) hide(); });
  // 指で触れたときは、1 回目で名前を出し、2 回目で作品へ進む
  blank.addEventListener("click", (event) => {
    if (event.detail && pointer !== "mouse" && !on) { event.preventDefault(); show(); }
  });
  window.addEventListener("pageshow", (event) => { if (event.persisted) hide(); });

  const cat = document.querySelector<HTMLButtonElement>(".cat");
  const status = document.querySelector<HTMLElement>("#cat-status");
  if (!cat) return;
  bringCat(cat, {
    blank,
    hop: drawing.hop,
    isIdle: () => !on && shown === site,
    reset: () => { if (held) { index = -1; hide(); } },
    // 次の作品 → … → もとの名前、と巡る
    play: (asked) => {
      if (on && index === works.length - 1) { index = -1; hide(); }
      else { show(); held = true; }
      if (asked && status) status.textContent = `L-${shown}`;
    },
  });
}
