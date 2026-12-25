import { sheet, thread } from "./memory-pictures.ts";

/** Resident Portal の絵。アップロード画面と確認画面の写しが残っていないため、マニュアルが届くまでの流れだけを、表紙と同じ紙と朱色の線で描く */
const scene = (body: string) => ({ box: "0 0 260 140", body });
const page = { size: 1.42 };
/** 質問と回答の候補 1 件。印は、人が確かめて公開するもの。点線は、公開しないもの */
const slip = (x: number, y: number, state?: "checked" | "hidden") => `<g transform="translate(${x} ${y})"${state === "hidden" ? ' class="old"' : ""}>
    <path class="paper" d="M3 0H113a3 3 0 0 1 3 3V29a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3V3a3 3 0 0 1 3-3Z"/>
    <rect class="${state === "hidden" ? "faded" : "ink"}" x="8" y="8" width="16" height="16" rx="2"/><text class="inverse" x="16" y="20.5">Q</text>
    <path d="M32 12H${state === "checked" ? 80 : 98}M32 21H${state === "checked" ? 68 : 74}"/>${state === "checked" ? thread("M91 16l6 7 11-14") : ""}
  </g>`;

export const portalPictures = {
  /** PDF を受け皿に入れる */
  upload: scene(`<path class="shade" d="M52 134H214"/>${sheet(84, 8, '<text x="24" y="36">PDF</text><path d="M10 46H38M10 53H30"/>', page)}
    <path class="paper" d="M56 92H82L90 104H146L154 92H204V130H56Z"/>${thread("M184 80V28M172 41L184 28L196 41")}`),
  /** 重なったページを、1 枚ずつ虫眼鏡で読む */
  read: scene(`<path class="shade" d="M46 132H214"/>${sheet(62, 28, "", { ...page, turn: -9 })}${sheet(80, 22, "", { ...page, turn: -3 })}
    ${sheet(98, 18, '<rect x="8" y="16" width="20" height="14"/><path d="M8 27l6-6 5 5 4-3 5 5M8 38H40M8 45H36M8 52H40"/>', { ...page, turn: 3 })}
    <circle class="paper" cx="172" cy="74" r="29"/><path d="M156 62H188M153 72H191M157 90H187"/>${thread("M154 81H190")}<path d="M193 95L214 118" stroke-width="7"/>`),
  /** 候補が何枚もできる */
  draft: scene(`<path class="shade" d="M62 132H206"/>${slip(52, 12)}${slip(72, 52)}${slip(92, 92)}`),
  /** 確かめた候補だけが、テナントのスマホに届く */
  publish: scene(`<path class="shade" d="M176 132H246"/>${slip(14, 10, "checked")}${slip(14, 50, "checked")}${slip(14, 98, "hidden")}
    ${thread("M134 26C156 26 150 60 176 60M134 66C150 66 154 60 176 60", [[134, 26], [134, 66]])}
    <rect class="paper" x="180" y="14" width="62" height="114" rx="8"/><path d="M203 22H219M194 41H222M194 47H212M194 67H226M194 73H216"/>
    <rect x="188" y="34" width="46" height="20" rx="2"/><rect x="188" y="60" width="46" height="20" rx="2"/><rect class="ink" x="188" y="104" width="46" height="13" rx="6"/>`),
};
