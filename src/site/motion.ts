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
document.addEventListener("click", (event) => {
  // 指で空白の本に触れた 1 回目は、名前を出すだけで移動しない
  takenBook = !event.defaultPrevented && event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a.book, a.blank") || undefined;
});

window.addEventListener("pageswap", (event) => {
  const swap = event as PageSwapEvent;
  const transition = swap.viewTransition;
  if (!transition) return;
  // ブラウザが切り替えの演出を見送ることがある。移動そのものは続くので、エラーにしない
  transition.ready.catch(() => {});
  const next = swap.activation?.entry?.url;
  if (!next) return;
  const nextPath = new URL(next).pathname;
  // 構成図のページには切り替えの演出が無い。先に取りやめないと、移った先で失敗が記録される
  if (nextPath.startsWith("/diagrams/")) {
    transition.skipTransition();
    return;
  }
  const name = (element: HTMLElement | null | undefined, value: string) => {
    if (!element) return;
    element.style.viewTransitionName = value;
    void transition.finished.finally(() => element.style.removeProperty("view-transition-name")).catch(() => {});
  };
  const book = takenBook?.pathname === nextPath ? takenBook : undefined;
  takenBook = undefined;
  if (book?.matches(".blank.is-on")) {
    // 空白の本から作品へ進むときは、大きな「L-○○」がそのまま詳細の見出しになる
    name(book.querySelector<HTMLElement>(".book-lean"), "vt-book");
    name(document.querySelector<HTMLElement>(".mark-line"), "vt-item-title");
    return;
  }
  name(book, "vt-book");
  const link = [...document.querySelectorAll<HTMLAnchorElement>("a[data-slug]")]
    .find((candidate) => candidate.pathname === nextPath);
  name(link?.closest("[data-item]")?.querySelector<HTMLElement>(".item-name"), "vt-item-title");
});
