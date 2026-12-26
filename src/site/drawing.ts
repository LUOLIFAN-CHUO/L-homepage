// 入口の図面: 近づくとハイフンの塊が脚から浮き、浮いた高さを朱の寸法線が測る。離れると落ちて脚に収まる
const highest = 36, gravity = 760, stiffness = 150, damping = 24;

export function prepareDrawing(stage: HTMLElement): { hop: () => void } {
  const svg = stage.querySelector<SVGSVGElement>(".entry-art svg");
  const find = <T extends SVGElement>(name: string) => svg?.querySelector<T>(`.lift-${name}`);
  const block = find("block"), dimension = find("dim"), rule = find("rule"), top = find("tick"), figure = find("number");
  if (!svg || !block || !dimension || !rule || !top || !figure || matchMedia("(prefers-reduced-motion: reduce)").matches) return { hop: () => {} };

  let lift = 0, speed = 0, target = 0, held = false, frame = 0, last = 0, timer = 0, pointer = "mouse";
  const draw = () => {
    const raise = `translate(0 ${-lift.toFixed(2)})`;
    block.setAttribute("transform", raise);
    top.setAttribute("transform", raise);
    rule.setAttribute("y2", String(-279.3 - lift));
    figure.setAttribute("y", String(-277 - lift / 2));
    figure.textContent = String(Math.round(lift));
    dimension.style.opacity = String(Math.min(1, Math.max(0, (lift - 4) / 8)));
  };
  const step = (now: number) => {
    let rest = Math.min(.05, (now - last) / 1000);
    last = now;
    while (rest > 0) {
      const dt = Math.min(rest, 1 / 240);
      rest -= dt;
      speed += (held ? (target - lift) * stiffness - speed * damping : -gravity) * dt;
      lift += speed * dt;
      // 脚に着いたら、ごく小さく一度だけ跳ねて止まる
      if (lift <= 0) { lift = 0; speed = !held && speed < -90 ? -speed * .26 : 0; }
    }
    draw();
    const still = held ? Math.abs(target - lift) < .05 && Math.abs(speed) < .5 : lift === 0 && speed === 0;
    frame = still ? 0 : requestAnimationFrame(step);
  };
  const raiseTo = (height: number) => {
    held = true;
    target = height;
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); }
  };
  const drop = () => {
    if (!held) return;
    held = false;
    speed = Math.min(speed, 0);
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); }
  };
  const hop = (hold: number) => { raiseTo(highest); clearTimeout(timer); timer = window.setTimeout(drop, hold); };
  // 塊の中心までの距離（図面の座標）
  const distance = (event: MouseEvent) => {
    const matrix = svg.getScreenCTM();
    return matrix ? Math.hypot(event.clientX - (matrix.a * 275 + matrix.e), event.clientY - (matrix.d * -266 + matrix.f)) / matrix.a : Infinity;
  };
  stage.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || document.body.classList.contains("is-entering")) return;
    const away = distance(event);
    // 持ち上げる距離と放す距離をずらし、境目で震えないようにする
    if (away < (held ? 210 : 165)) raiseTo(highest * (.4 + .6 * Math.min(1, Math.max(0, (210 - away) / 130))));
    else drop();
  });
  stage.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse") drop(); });
  stage.addEventListener("pointerdown", (event) => { pointer = event.pointerType; });
  // 指では、触れると持ち上がり、少しして落ちる
  stage.addEventListener("click", (event) => {
    if (pointer === "mouse" || event.target instanceof Element && event.target.closest("a, button") || distance(event) > 110) return;
    hop(700);
  });
  return { hop: () => hop(380) };
}
