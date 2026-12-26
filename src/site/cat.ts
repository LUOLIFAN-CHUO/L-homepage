// 入口の猫: 目で追い、まばたきし、触られないと眠る。押すと尾で空白の本を引き出す
const sleepAfter = 25_000;
const curve = "cubic-bezier(.3, .7, .3, 1)";

interface Tricks {
  /** 尾が本に当たる瞬間に呼ぶ。asked は、人が押したとき true */
  play: (asked: boolean) => void;
  hop: () => void;
  /** 最初の実演をしてよいか */
  isIdle: () => boolean;
  reset: () => void;
  /** 実演の前に見る相手 */
  blank: HTMLElement;
}

export function bringCat(cat: HTMLButtonElement, { play, hop, isIdle, reset, blank }: Tricks) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const part = (name: string) => cat.querySelector<SVGGElement>(`.cat-${name}`)!;
  const head = part("head"), tail = part("tail"), lean = part("lean");
  const eyes = [...cat.querySelectorAll<SVGGElement>(".cat-eye")], pupils = [...cat.querySelectorAll<SVGGElement>(".cat-pupil")];
  let gaze = [0, 0], goal = [0, 0], frame = 0, blinkTimer = 0, sleepTimer = 0, asked = false;

  const look = ([x, y]: number[]) => {
    for (const pupil of pupils) pupil.setAttribute("transform", `translate(${(x * 3).toFixed(2)} ${(y * 2).toFixed(2)})`);
    if (!still) head.style.rotate = `${(x * 5).toFixed(2)}deg`;
  };
  const follow = () => {
    gaze = gaze.map((value, i) => value + (goal[i] - value) * .22);
    look(gaze);
    frame = Math.hypot(goal[0] - gaze[0], goal[1] - gaze[1]) > .01 ? requestAnimationFrame(follow) : 0;
  };
  const aim = (x: number, y: number) => {
    const box = head.getBoundingClientRect(), dx = x - (box.left + box.width / 2), dy = y - (box.top + box.height / 2);
    const far = Math.hypot(dx, dy) || 1, pull = Math.min(1, far / 90);
    goal = [dx / far * pull, dy / far * pull];
    if (still) look(goal);
    else frame ||= requestAnimationFrame(follow);
  };

  const swish = () => tail.animate([{ rotate: "0deg" }, { rotate: "-15deg", offset: .3 }, { rotate: "9deg", offset: .68 }, { rotate: "0deg" }], { duration: 1100, easing: "ease-in-out" });
  const blinkLater = () => {
    blinkTimer = window.setTimeout(() => {
      if (!document.hidden) {
        for (const eye of eyes) eye.animate([{ scale: "1 1" }, { scale: "1 .08", offset: .4 }, { scale: "1 1" }], { duration: 190 });
        if (Math.random() < .5) swish();
      }
      blinkLater();
    }, 2600 + Math.random() * 3600);
  };
  // 開いた目と閉じた目の切り替えは CSS（is-asleep）
  const rouse = () => {
    clearTimeout(sleepTimer);
    if (!still) sleepTimer = window.setTimeout(() => { clearTimeout(blinkTimer); cat.classList.add("is-asleep"); }, sleepAfter);
    if (!cat.classList.contains("is-asleep")) return;
    cat.classList.remove("is-asleep");
    if (still) return;
    swish();
    blinkLater();
  };

  const flick = (byPerson: boolean) => {
    if (still) { play(byPerson); return; }
    // 尾を一度引いてから振り、下の空白の本の天に当てる
    tail.animate([{ rotate: "0deg" }, { rotate: "16deg", offset: .2 }, { rotate: "-15deg", offset: .42 }, { rotate: "5deg", offset: .7 }, { rotate: "0deg" }], { duration: 700, easing: curve });
    lean.animate([{ rotate: "0deg" }, { rotate: "-1.4deg", offset: .22 }, { rotate: "1.2deg", offset: .44 }, { rotate: "0deg" }], { duration: 700, easing: curve });
    window.setTimeout(hop, 60);
    window.setTimeout(() => play(byPerson), 150);
  };

  const notice = (event: PointerEvent) => { rouse(); aim(event.clientX, event.clientY); };
  window.addEventListener("pointermove", notice, { passive: true });
  window.addEventListener("pointerdown", notice, { passive: true });
  window.addEventListener("scroll", rouse, { passive: true });
  // 押しただけでフォーカスを残さない。残すと、次に何かのキーを押したときにフォーカスの印が出る
  cat.addEventListener("mousedown", (event) => event.preventDefault());
  cat.addEventListener("click", () => { asked = true; rouse(); flick(true); });

  // 図面と棚の出場が終わってから目を開ける。触られなければ、一度だけ自分でやってみせて元に戻す
  const entering = document.body.classList.contains("is-entering");
  if (still) { rouse(); return; }
  window.setTimeout(rouse, entering ? 1450 : 250);
  if (!entering) return;
  window.setTimeout(() => {
    if (asked || !isIdle() || window.scrollY >= 200) return;
    const box = blank.getBoundingClientRect();
    aim(box.left, box.top);
    flick(false);
    window.setTimeout(() => { if (!asked && !blank.matches(":hover")) reset(); }, 2600);
  }, 2500);
}
