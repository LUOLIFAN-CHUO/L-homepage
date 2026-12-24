const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const contact = document.querySelector<HTMLDetailsElement>("details.contact");
const summary = contact?.querySelector("summary");
if (contact && summary) {
  const reflect = () => summary.setAttribute("aria-expanded", String(contact.open));
  contact.addEventListener("toggle", reflect);
  reflect();
  const closeOutside = (event: Event) => {
    if (contact.open && event.target instanceof Node && !contact.contains(event.target)) contact.open = false;
  };
  document.addEventListener("pointerdown", closeOutside);
  document.addEventListener("focusin", closeOutside);
  document.addEventListener("keydown", (event) => {
    if (contact.open && event.key === "Escape") {
      contact.open = false;
      summary.focus();
    }
  });
}

if (!reduced.matches) {
  let enter = true;
  try {
    enter = !sessionStorage.getItem("l-library-visited");
    sessionStorage.setItem("l-library-visited", "1");
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    enter ||= navigation?.type === "reload";
  } catch {
    // Animation can run without storage.
  }
  if (enter) {
    document.body.classList.add("is-entering");
    if (document.documentElement.dataset.screen !== "S-01") {
      document.querySelectorAll<HTMLElement>(".rise").forEach((element, index) => element.style.setProperty("--i", String(index)));
    }
    // 入口では、図面を引き終えたあとに棚の本が置かれる（最後の 1 冊が倒れ終わるのは約 1.2 秒後）
    window.setTimeout(() => document.body.classList.remove("is-entering"), 1300);
  }
}

const slot = document.querySelector<HTMLElement>("#slot");
if (slot?.parentElement) {
  const word = slot.parentElement;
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
  let animation: Animation | undefined;
  const setSlot = (value: string) => {
    if (slot.textContent === value) return;
    slot.textContent = value;
    fitWord();
    animation?.cancel();
    if (!reduced.matches) {
      animation = slot.animate([{ opacity: 0, translate: "0 .14em" }, { opacity: 1, translate: "0 0" }],
        { duration: 229, easing: "cubic-bezier(.23, 1, .32, 1)" });
    }
  };
  for (const item of document.querySelectorAll<HTMLElement>(".entry-latest [data-suffix]")) {
    const show = () => setSlot(item.dataset.suffix || "ibrary");
    item.addEventListener("mouseenter", show);
    item.addEventListener("focusin", show);
    item.addEventListener("mouseleave", () => { if (!item.contains(document.activeElement)) setSlot("ibrary"); });
    item.addEventListener("focusout", (event) => {
      if (!item.contains(event.relatedTarget as Node | null) && !item.matches(":hover")) setSlot("ibrary");
    });
  }
}

const nav = document.querySelector<HTMLElement>(".nav-list");
const indicator = nav?.querySelector<HTMLElement>(".nav-indicator");
if (nav && indicator) {
  const current = nav.querySelector<HTMLElement>('[aria-current="page"]');
  const position = (link: HTMLElement) => {
    indicator.style.setProperty("--x", `${link.getBoundingClientRect().left - nav.getBoundingClientRect().left}px`);
    indicator.style.setProperty("--w", `${link.offsetWidth}px`);
    indicator.classList.add("is-on");
  };
  if (current) {
    const observer = new ResizeObserver(() => position(current));
    observer.observe(nav);
  }
  nav.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLElement>(".nav-link") : null;
    if (link) position(link);
  });
}

// 入口の棚で押した本。画面の切り替えのあいだ、その本だけが上へ抜けていく
let takenBook: HTMLAnchorElement | undefined;
for (const book of document.querySelectorAll<HTMLAnchorElement>("a.book")) {
  book.addEventListener("click", () => { takenBook = book; });
}

window.addEventListener("pageswap", (event) => {
  const swap = event as PageSwapEvent;
  if (!swap.viewTransition) return;
  const next = swap.activation?.entry?.url;
  if (!next) return;
  const nextPath = new URL(next).pathname;
  // 構成図のページには切り替えの演出が無い。先に取りやめないと、移った先で失敗が記録される
  if (nextPath.startsWith("/diagrams/")) {
    swap.viewTransition.ready.catch(() => {});
    swap.viewTransition.skipTransition();
    return;
  }
  if (takenBook?.pathname === nextPath) {
    const book = takenBook;
    book.style.viewTransitionName = "vt-book";
    void swap.viewTransition.finished.finally(() => book.style.removeProperty("view-transition-name")).catch(() => {});
  }
  takenBook = undefined;
  const link = [...document.querySelectorAll<HTMLAnchorElement>("a[data-slug]")]
    .find((candidate) => candidate.pathname === nextPath);
  const heading = link?.closest("[data-item]")?.querySelector<HTMLElement>(".item-name");
  if (heading) {
    heading.style.viewTransitionName = "vt-item-title";
    void swap.viewTransition.finished.finally(() => heading.style.removeProperty("view-transition-name")).catch(() => {});
  }
});
