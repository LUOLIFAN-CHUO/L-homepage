import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { FigureSet, SiteContent } from "../src/content/model.ts";
import { copy } from "../src/site/copy.ts";
import { buyLabel, stocks } from "../src/site/heatmap.ts";
import { plates } from "../src/site/plates.ts";
import { residentPortal } from "../src/site/resident-portal.ts";
import { teamMemory } from "../src/site/team-memory.ts";

const families = [
  { name: "shippori-mincho", weights: [500, 700] },
  { name: "zen-kaku-gothic-new", weights: [400, 500, 700] },
];

const figureCopy: Record<FigureSet, unknown> = { "team-memory": teamMemory, "resident-portal": residentPortal };

function siteCharacters(content: SiteContent): number[] {
  const figures = JSON.stringify(content.projects.map((project) => project.figures && figureCopy[project.figures]));
  // 口絵の文字は、載せている作品の分だけを集める
  const art = JSON.stringify(content.projects.map(({ slug }) => [plates[slug], slug === "l-kabu" && [buyLabel, stocks, "▲▼"]]));
  const text = JSON.stringify(content) + JSON.stringify(copy) + art + figures + "日本語中文©—←→↗’";
  const points = new Set(Array.from(text, (character) => character.codePointAt(0)!));
  for (let point = 32; point <= 126; point++) points.add(point);
  return [...points].filter((point) => point >= 32).sort((a, b) => a - b);
}

export async function bundleFonts(root: string, directory: string, content: SiteContent) {
  const fonts = join(directory, "fonts");
  await mkdir(fonts, { recursive: true });
  const points = siteCharacters(content);
  const css: string[] = [];
  for (const family of families) {
    const source = join(root, "node_modules", "@fontsource", family.name);
    await copyFile(join(source, "LICENSE"), join(fonts, `${family.name}-OFL.txt`));
    for (const weight of family.weights) {
      const stylesheet = await readFile(join(source, `${weight}.css`), "utf8");
      for (const face of stylesheet.matchAll(/@font-face\s*\{([^}]+)\}/g)) {
        const name = /font-family:\s*'([^']+)';/.exec(face[1])?.[1];
        const filename = /url\(\.\/files\/([\w.-]+\.woff2)\)/.exec(face[1])?.[1];
        const ranges = /unicode-range:\s*([^;]+);/.exec(face[1])?.[1];
        if (!name || !filename || !ranges) throw new Error("Unexpected font package format");
        const intervals = [...ranges.matchAll(/U\+([\da-f]+)(?:-([\da-f]+))?/gi)]
          .map(([, start, end]) => [parseInt(start, 16), parseInt(end ?? start, 16)]);
        const included = points.filter((point) => intervals.some(([start, end]) => start <= point && point <= end));
        if (included.length === 0) continue;
        await copyFile(join(source, "files", filename), join(fonts, filename));
        const unicode = included.map((point) => `U+${point.toString(16)}`).join(",");
        css.push(`@font-face{font-family:'${name}';font-weight:${weight};font-style:normal;font-display:swap;src:url('/fonts/${filename}') format('woff2');unicode-range:${unicode}}`);
      }
    }
  }
  await writeFile(join(directory, "fonts.css"), css.join("\n") + "\n");
}
