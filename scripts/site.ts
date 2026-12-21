import { spawn } from "node:child_process";
import { createReadStream } from "node:fs";
import { copyFile, cp, lstat, mkdir, mkdtemp, open, rename, rm, stat, writeFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import { extname, join, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { inspectContent } from "../src/content/read.ts";
import { mobileShotWidth, screenshotWidths, tokyoDate, type ProjectIdentity, type SiteContent } from "../src/content/model.ts";
import { entriesAtCommit, loadLocalSettings, pagesSettings, syncBaseline, type Baseline } from "./baseline.ts";
import { bundleFonts } from "./fonts.ts";

type Command = "check" | "build" | "preview";

const messages = {
  "E-SETUP": "运行环境未准备完成，请按项目安装说明检查环境。",
  "E-BASELINE": "无法确认上次成功发布的内容，请检查发布基准后重试。",
  "E-CHECK": "代码检查失败，未生成可发布的网站。",
  "E-BUILD": "网站生成失败，未发布。",
  "E-OUTPUT": "无法保存完整的生成结果，请检查磁盘空间和写入权限。",
  "E-INPUT_CHANGED": "内容在生成期间发生变化，请重新执行。",
  "E-PREVIEW": "本机预览启动或运行失败，请查看诊断后重试。",
  "E-INTERRUPTED": "操作已中断。",
};

class SiteError extends Error {
  code: string;
  details: string;

  constructor(code: keyof typeof messages | "E-USAGE" | "E-PORT", message?: string, details = "") {
    super(message ?? (code in messages ? messages[code as keyof typeof messages] : ""));
    this.code = code;
    this.details = details;
  }
}

const help: Record<Command, string> = {
  check: "内容检查 — 检查全部项目和个人介绍，不修改文件、不发布。\n用法：npm run content:check [-- --help]\n选项：--help  显示帮助并退出。",
  build: "网站生成 — 检查内容和代码，再生成正式页面，不发布。\n用法：npm run build [-- --help]\n选项：--help  显示帮助并退出。",
  preview: "网站预览 — 检查并生成正式页面，然后仅在本机访问。\n用法：npm run preview [-- --local] [--port <number>]\n      npm run preview -- --help\n选项：--local          以当前 Git 提交为基准，仅生成临时预览，保留作品的公开链接。\n      --port <number>  本机端口，默认 4321，范围 1024–65535。\n      --help           显示帮助并退出。",
};

function oneLine(value: string) {
  return value.replace(/\p{Cc}/gu, (character) => JSON.stringify(character).slice(1, -1));
}

function parseArguments(command: Command, args: string[]) {
  if (args.length === 1 && args[0] === "--help") return { help: true, port: 4321 };
  const local = command === "preview" && args[0] === "--local";
  if (local) args = args.slice(1);
  if (!args.length) return { help: false, port: 4321, local };
  if (command === "preview" && args.length === 2 && args[0] === "--port" && /^\d+$/.test(args[1])) {
    const port = Number(args[1]);
    if (port >= 1024 && port <= 65535) return { help: false, port, local };
  }
  throw new SiteError("E-USAGE", `参数无效：${oneLine(args.join(" "))}。请使用 --help 查看用法。`);
}

async function listen(server: Server, port: number) {
  try {
    await new Promise<void>((resolveListening, reject) => {
      server.once("error", reject);
      server.listen(port, "127.0.0.1", () => {
        server.off("error", reject);
        resolveListening();
      });
    });
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "EADDRINUSE" || code === "EACCES") {
      throw new SiteError("E-PORT", `端口 ${port} 不可用，请停止已有预览或使用 --port 指定其他端口。`);
    }
    throw new SiteError("E-PREVIEW", undefined, code);
  }
}

const mimeTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".webp": "image/webp",
  ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2",
};

export function previewServer(directory: string) {
  return createServer(async (request, response) => {
    if (request.method !== "GET" && request.method !== "HEAD") {
      response.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    try {
      const path = decodeURIComponent(new URL(request.url ?? "/", "http://127.0.0.1").pathname);
      if (/[\\\x00-\x1f]/.test(path) || path.split("/").some((part) => part.startsWith("."))) throw new Error();
      let filename = resolve(directory, `.${path}`);
      if (filename !== directory && !filename.startsWith(directory + sep)) throw new Error();
      let info = await stat(filename);
      if (info.isDirectory()) {
        if (!path.endsWith("/")) {
          const url = new URL(request.url ?? "/", "http://127.0.0.1");
          response.writeHead(308, { Location: `${url.pathname}/${url.search}` }).end();
          return;
        }
        filename = join(filename, "index.html");
        info = await stat(filename);
      }
      if (!info.isFile()) throw new Error();
      response.writeHead(200, {
        "Content-Type": mimeTypes[extname(filename)] ?? "application/octet-stream",
        "Content-Length": info.size,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      });
      if (request.method === "HEAD") response.end();
      else createReadStream(filename).on("error", () => response.destroy()).pipe(response);
    } catch {
      response.writeHead(404).end("Not found");
    }
  });
}

async function astro(root: string, stage: string, command: "check" | "build", signal?: AbortSignal) {
  const entry = join(root, "node_modules/astro/bin/astro.mjs");
  const child = spawn(process.execPath, [entry, command], {
    cwd: root, signal,
    env: { ...process.env, L_HOMEPAGE_BUILD_DIR: stage, ASTRO_TELEMETRY_DISABLED: "1" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let output = "";
  child.stdout.on("data", (text) => { output = (output + text).slice(-128_000); });
  child.stderr.on("data", (text) => { output = (output + text).slice(-128_000); });
  const code = await new Promise<number | null>((resolveCode, reject) => {
    child.once("error", reject);
    child.once("close", resolveCode);
  }).catch(() => null);
  if (signal?.aborted) throw new SiteError("E-INTERRUPTED");
  if (code !== 0) throw new SiteError(command === "check" ? "E-CHECK" : "E-BUILD", undefined, output.trim());
  if (output.trim()) console.log(output.trimEnd());
}

// 兄弟プロジェクトの単一 HTML だけを一時プレビューに置く。公開用の dist には入れない。
export async function stageLocalDemo(root: string, stage: string, liveUrl?: string) {
  if (liveUrl) return;
  const source = resolve(root, "../L-home/dist/L-home.html");
  const info = await lstat(source).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== "ENOENT") throw error;
  });
  if (!info?.isFile()) return;
  const directory = join(stage, "public", "demo");
  await mkdir(directory, { recursive: true });
  await copyFile(source, join(directory, "l-home.html"));
  return "/demo/l-home.html";
}

async function stageSite(
  root: string, stage: string,
  content: SiteContent,
  { projects, archives }: Pick<Awaited<ReturnType<typeof inspectContent>>, "projects" | "archives">,
) {
  await cp(join(root, "public"), join(stage, "public"), { recursive: true });
  await bundleFonts(root, join(stage, "public"), content);
  const assets = join(stage, "public", "media");
  await mkdir(assets, { recursive: true });
  await writeFile(join(stage, "site.json"), JSON.stringify(content));
  async function variants(image: Buffer, name: string, originalWidth: number) {
    for (const width of screenshotWidths(originalWidth)) {
      await sharp(image).autoOrient().resize({ width }).webp({ quality: 84 })
        .toFile(join(assets, `${name}-${width}.webp`));
    }
  }
  if (archives.length) {
    const cards = join(stage, "public", "archives");
    await mkdir(cards, { recursive: true });
    for (const { data, image } of archives) {
      await sharp(image).autoOrient().resize({ width: Math.min(768, data.cover.width) })
        .webp({ quality: 88 }).toFile(join(cards, `${data.slug}.webp`));
    }
  }
  for (const { data, image, mobileImage, galleryImages } of projects) {
    await variants(image, data.slug, data.screenshot.width);
    if (data.gallery) {
      await mkdir(join(assets, data.slug));
      for (const [index, slide] of data.gallery.entries()) {
        await variants(galleryImages[index], `${data.slug}/${index + 1}`, slide.width);
      }
    }
    if (mobileImage && data.screenshot.mobile) {
      await sharp(mobileImage).autoOrient().resize({ width: Math.min(mobileShotWidth, data.screenshot.mobile.width) })
        .webp({ quality: 84 }).toFile(join(assets, `${data.slug}-mobile.webp`));
    }
  }
}

async function commitOutput(root: string, stage: string) {
  const target = join(root, "dist");
  const incoming = join(stage, "incoming");
  const previous = join(stage, "previous");
  await cp(join(stage, "dist"), incoming, { recursive: true, errorOnExist: true });
  const lock = join(root, ".local", "dist.lock");
  const descriptor = await open(lock, "wx");
  try {
    let hasPrevious = false;
    try {
      await rename(target, previous);
      hasPrevious = true;
    } catch (error) {
      if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error;
    }
    try {
      await rename(incoming, target);
    } catch (error) {
      if (hasPrevious) await rename(previous, target);
      throw error;
    }
  } finally {
    await descriptor.close();
    await rm(lock);
  }
}

function closeServer(server: Server) {
  return new Promise<void>((resolveClose) => {
    server.close(() => resolveClose());
    server.closeAllConnections();
  });
}

interface SiteOptions {
  root?: string;
  now?: Date;
  signal?: AbortSignal;
  loadBaseline?: (root: string) => Promise<Pick<Baseline, "entries">>;
}

export async function runSite(command: Command, args: string[], options: SiteOptions = {}): Promise<number> {
  const root = resolve(options.root ?? ".");
  const today = tokyoDate(options.now);
  const signal = options.signal;
  const assertRunning = () => { if (signal?.aborted) throw new SiteError("E-INTERRUPTED"); };
  let work: string | undefined;
  let preview: Server | undefined;
  try {
    const argsResult = parseArguments(command, args);
    if (argsResult.help) {
      console.log(help[command]);
      return 0;
    }
    assertRunning();
    if (!(await stat(join(root, "package.json")).catch(() => null))?.isFile()) throw new SiteError("E-SETUP");
    if (command === "preview") {
      const probe = createServer();
      await listen(probe, argsResult.port);
      await closeServer(probe);
    }

    let entries: ProjectIdentity[];
    try {
      if (argsResult.local) {
        entries = await entriesAtCommit(root, "HEAD");
        console.log("本地预览：按当前 Git 提交检查已有项目，不核对线上发布记录。");
      } else {
        loadLocalSettings(root);
        entries = (await (options.loadBaseline ?? ((cwd) => syncBaseline(cwd, pagesSettings())))(root)).entries;
      }
    } catch {
      assertRunning();
      throw new SiteError("E-BASELINE");
    }

    const result = await inspectContent(root, today, entries);
    assertRunning();
    if (!result.content) {
      for (const { file, field, message } of result.diagnostics) {
        console.error(`E-CONTENT ${oneLine(file)} [${oneLine(field)}]: ${oneLine(message)}`);
      }
      console.error(`内容检查失败：共 ${result.diagnostics.length} 个问题。未发布任何内容。`);
      return 1;
    }
    console.log(`内容检查通过：项目 ${result.content.projects.length} 项，过往作品 ${result.content.archives.length} 项，介绍 1 份，语言 ja/en/zh。`);
    console.log("请确认内容属实、三语含义一致，并已通读日语。");
    if (command === "check") return 0;

    try {
      await mkdir(join(root, ".local"), { recursive: true });
      work = await mkdtemp(join(root, ".local", "build-"));
      const home = result.content.projects.find((project) => project.slug === "l-home");
      if (argsResult.local && home) {
        home.localDemoUrl = await stageLocalDemo(root, work, home.liveUrl);
        if (!home.liveUrl && !home.localDemoUrl) console.warn("未找到 ../L-home/dist/L-home.html，已隐藏本地演示入口。");
      }
      await stageSite(root, work, result.content, result);
    } catch {
      throw new SiteError("E-OUTPUT");
    }
    await astro(root, work, "check", signal);
    await astro(root, work, "build", signal);

    const current = await inspectContent(root, today, entries);
    assertRunning();
    if (!current.content || current.digest !== result.digest) throw new SiteError("E-INPUT_CHANGED");
    try {
      if (!argsResult.local) await commitOutput(root, work);
    } catch {
      throw new SiteError("E-OUTPUT");
    }
    if (!argsResult.local) console.log("网站生成完成：dist/。尚未发布。");
    if (command === "build") return 0;

    preview = previewServer(join(work, "dist"));
    await listen(preview, argsResult.port);
    console.log(`本机预览：http://127.0.0.1:${argsResult.port}/`);
    console.log("仅供本机访问。修改后请按 Ctrl+C 停止并重新执行。尚未发布。");

    await new Promise<void>((_, reject) => {
      preview?.once("error", () => reject(new SiteError("E-PREVIEW")));
      preview?.once("close", () => reject(new SiteError("E-PREVIEW")));
      if (signal?.aborted) reject(new SiteError("E-INTERRUPTED"));
      else signal?.addEventListener("abort", () => reject(new SiteError("E-INTERRUPTED")), { once: true });
    });
    return 0;
  } catch (error) {
    const fault = signal?.aborted ? new SiteError("E-INTERRUPTED")
      : error instanceof SiteError ? error : new SiteError("E-SETUP");
    console.error(`${fault.code}: ${fault.message}`);
    if (fault.details) console.error(fault.details);
    return fault.code === "E-USAGE" ? 2 : fault.code === "E-INTERRUPTED" ? 130 : 1;
  } finally {
    if (preview?.listening) await closeServer(preview);
    if (work) await rm(work, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const command = process.argv[2] as Command;
  const aborter = new AbortController();
  process.once("SIGINT", () => aborter.abort());
  process.once("SIGTERM", () => aborter.abort());
  process.exitCode = await runSite(command, process.argv.slice(3), { signal: aborter.signal });
}
