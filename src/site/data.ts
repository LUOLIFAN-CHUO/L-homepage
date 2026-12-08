import { readFileSync } from "node:fs";
import { join } from "node:path";
import { type SiteContent } from "../content/model.ts";

let content: SiteContent | undefined;

export function loadSite(): SiteContent {
  if (!content) {
    const directory = process.env.L_HOMEPAGE_BUILD_DIR;
    if (!directory) throw new Error("Use the project build command to prepare validated site content");
    content = JSON.parse(readFileSync(join(directory, "site.json"), "utf8")) as SiteContent;
  }
  return content;
}
