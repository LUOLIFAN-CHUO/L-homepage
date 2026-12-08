import { appendFile, readFile, readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import {
  commitPattern, currentDeployment, deploymentStatus, git, pagesReader, pagesSettings, syncBaseline,
  type Baseline, type Deployment, type PagesReader,
} from "./baseline.ts";

type ReleaseError = "E-SETUP" | "E-BASELINE" | "E-OUTPUT" | "E-PUBLISH" | "E-PUBLISH_UNKNOWN";
const messages: Record<ReleaseError, string> = {
  "E-SETUP": "运行环境未准备完成，请按项目安装说明检查环境。",
  "E-BASELINE": "无法确认上次成功发布的内容，请检查发布基准后重试。",
  "E-OUTPUT": "无法保存完整的生成结果，请检查磁盘空间和写入权限。",
  "E-PUBLISH": "发布失败，请查看自动发布日志后重试。",
  "E-PUBLISH_UNKNOWN": "无法确认发布结果，请先核对当前公开版本再重试。",
};

interface Attempt {
  repository: string;
  run: number;
  number: number;
  commit: string;
}

function currentAttempt(): Attempt {
  const { GITHUB_REPOSITORY, GITHUB_RUN_ID, GITHUB_RUN_ATTEMPT, GITHUB_SHA } = process.env;
  if (process.env.GITHUB_EVENT_NAME !== "push" || process.env.GITHUB_REF !== "refs/heads/main"
    || !GITHUB_REPOSITORY || !/^[\w.-]+\/[\w.-]+$/.test(GITHUB_REPOSITORY)
    || !/^\d+$/.test(GITHUB_RUN_ID ?? "") || !/^\d+$/.test(GITHUB_RUN_ATTEMPT ?? "")
    || !GITHUB_SHA || !commitPattern.test(GITHUB_SHA)) throw new Error("Not a main push");
  return { repository: GITHUB_REPOSITORY, run: Number(GITHUB_RUN_ID), number: Number(GITHUB_RUN_ATTEMPT), commit: GITHUB_SHA };
}

export function attemptMarker(attempt: Pick<Attempt, "run" | "number">): string {
  return `github-actions:${attempt.run}:${attempt.number}`;
}

function matchesAttempt(deployment: Deployment, attempt: Pick<Attempt, "run" | "number">) {
  return deployment.deployment_trigger?.metadata?.commit_message === attemptMarker(attempt);
}

async function github<T>(repository: string, path: string): Promise<T> {
  if (!process.env.GITHUB_TOKEN) throw new Error("GitHub token not available");
  const response = await fetch(`https://api.github.com/repos/${repository}/actions/${path}`, {
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: "application/vnd.github+json" },
    signal: AbortSignal.timeout(10_000),
    redirect: "error",
  });
  if (!response.ok) throw new Error(`GitHub Actions API status ${response.status}`);
  return await response.json() as T;
}

export function uncertainUpload(
  steps: { name: string; conclusion: string | null; started_at: string | null }[],
) {
  const upload = steps.find((step) => step.name === "Upload static site");
  const confirmed = steps.some((step) => step.name === "Verify production" && step.conclusion === "success");
  return Boolean(upload?.started_at && upload.conclusion !== "skipped" && !confirmed);
}

async function assertNoPending(reader: PagesReader, attempt: Attempt) {
  const deployments: Deployment[] = [];
  for await (const entry of reader.deployments()) {
    if (deploymentStatus(entry) === "pending") throw new Error("Cloudflare has a pending production upload");
    deployments.push(entry);
  }

  for (let page = 1; page <= 100; page++) {
    const { workflow_runs: runs } = await github<{ workflow_runs: { id: number; run_attempt: number }[] }>(
      attempt.repository, `workflows/publish.yml/runs?branch=main&event=push&per_page=25&page=${page}`,
    );
    for (const run of runs) {
      const last = run.id === attempt.run ? attempt.number - 1 : run.run_attempt;
      for (let number = last; number > 0; number--) {
        const { jobs } = await github<{ jobs: { steps: Parameters<typeof uncertainUpload>[0] }[] }>(
          attempt.repository, `runs/${run.id}/attempts/${number}/jobs?per_page=30`,
        );
        if (!jobs.some((job) => uncertainUpload(job.steps ?? []))) continue;
        if (!deployments.some((entry) => matchesAttempt(entry, { run: run.id, number }))) {
          throw new Error(`Unconfirmed Pages upload for job ${run.id}, attempt ${number}`);
        }
      }
    }
    if (runs.length < 25) return;
  }
  throw new Error("Unable to verify earlier production jobs");
}

async function collectOutput(directory: string, prefix = ""): Promise<{ path: string; bytes: number }[]> {
  const result: { path: string; bytes: number }[] = [];
  for (const item of await readdir(join(directory, prefix), { withFileTypes: true })) {
    const path = prefix + item.name;
    if (item.isDirectory()) result.push(...await collectOutput(directory, path + "/"));
    else if (item.isFile()) result.push({ path, bytes: (await stat(join(directory, path))).size });
    else throw new Error("Unexpected file type in dist");
  }
  return result;
}

async function smoke(hostname: string) {
  const files = await collectOutput("dist");
  const pages = files.filter(({ path }) => /(?:^|\/)index\.html$/.test(path));
  if (!pages.some(({ path }) => path === "index.html")) throw new Error("Missing site entry");
  for (const { path } of pages) {
    const expected = await readFile(join("dist", path), "utf8");
    const route = "/" + path.slice(0, -"index.html".length);
    const response = await fetch(`https://${hostname}${route}`, {
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok || !(response.headers.get("content-type") ?? "").includes("text/html")) throw new Error("HTML unavailable");
    const html = await response.text();
    for (const pattern of [/<html[^>]*\blang="[^"]+"[^>]*>/, /<title>[^<]*<\/title>/]) {
      const value = expected.match(pattern)?.[0];
      if (!value || !html.includes(value)) throw new Error(`Unexpected response at ${route}`);
    }
  }
  for (const { path } of files.filter(({ path }) => path.startsWith("media/"))) {
    const response = await fetch(`https://${hostname}/${path}`, {
      method: "HEAD", redirect: "error", signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok || !(response.headers.get("content-type") ?? "").startsWith("image/")) {
      throw new Error(`Image unavailable at /${path}`);
    }
  }
}

async function release() {
  const mode = process.argv[2];
  let stage: ReleaseError = "E-SETUP";
  try {
    const attempt = currentAttempt();
    const settings = pagesSettings();
    const reader = pagesReader(settings);
    const root = process.cwd();
    if (mode === "prepare") {
      if (process.env.UPLOAD_CONFIGURED !== "true" || !process.env.GITHUB_OUTPUT) throw new Error("GitHub deployment settings");
      const main = await git(root, ["ls-remote", "origin", "refs/heads/main"]);
      if (main.split(/\s+/)[0] !== attempt.commit) {
        await appendFile(process.env.GITHUB_OUTPUT, "publish=false\n");
        console.log("当前提交已不是远程 main 的最新版本，跳过发布。");
        return 0;
      }
      stage = "E-BASELINE";
      const checked = JSON.parse(await readFile(".local/published-baseline.json", "utf8")) as Baseline;
      const current = await currentDeployment(settings, reader);
      if (checked.deploymentId !== (current?.id ?? null)) throw new Error("Production changed during the build");
      if (current) await git(root, ["merge-base", "--is-ancestor", current.commit, attempt.commit]);

      stage = "E-PUBLISH_UNKNOWN";
      await assertNoPending(reader, attempt);
      stage = "E-OUTPUT";
      const files = await collectOutput("dist");
      if (!files.some(({ path }) => path === "index.html") || files.length > 20_000
        || files.some(({ path, bytes }) => bytes > 25 * 1024 * 1024 || /(?:^|\/)\.|published-baseline|^site\.json$/.test(path))) {
        throw new Error("Invalid upload contents");
      }
      const stillLatest = await git(root, ["ls-remote", "origin", "refs/heads/main"]);
      if (stillLatest.split(/\s+/)[0] !== attempt.commit) {
        await appendFile(process.env.GITHUB_OUTPUT, "publish=false\n");
        console.log("当前提交已不是远程 main 的最新版本，跳过发布。");
        return 0;
      }
      await appendFile(process.env.GITHUB_OUTPUT, `publish=true\nmarker=${attemptMarker(attempt)}\n`);
      return 0;
    }

    if (mode !== "verify") throw new Error("Unknown release phase");
    stage = "E-PUBLISH_UNKNOWN";
    const deadline = Date.now() + 120_000;
    while (Date.now() < deadline) {
      let current: Awaited<ReturnType<typeof currentDeployment>> = null;
      let selected: Deployment | undefined;
      try {
        for await (const entry of reader.deployments()) {
          if (matchesAttempt(entry, attempt)) {
            selected = entry;
            break;
          }
        }
        current = await currentDeployment(settings, reader);
      } catch {
        // Cloudflare can still be switching the production alias.
      }
      if (selected && deploymentStatus(selected) === "failed") {
        stage = "E-PUBLISH";
        throw new Error("Cloudflare marked this deployment as failed");
      }
      if (selected && current?.id === selected.id && current.commit === attempt.commit
        && deploymentStatus(selected) === "success") {
        try {
          await smoke(settings.hostname);
          const baseline = await syncBaseline(root, settings, reader);
          if (baseline.deploymentId !== current.id) throw new Error("Production changed during verification");
          console.log(`发布成功：https://${settings.hostname}/（提交 ${attempt.commit}）。`);
          return 0;
        } catch {
          // Retry within the same verification window without uploading again.
        }
      }
      await setTimeout(Math.min(5_000, Math.max(0, deadline - Date.now())));
    }
    throw new Error(`Unable to verify upload ${attemptMarker(attempt)}`);
  } catch (error) {
    const safe = error instanceof Error ? error.message : "";
    console.error(`${stage}: ${messages[stage]}`);
    if (/^(?:Cloudflare has a pending production upload|Unconfirmed Pages upload for job \d+, attempt \d+|Unable to verify upload github-actions:\d+:\d+)$/.test(safe)) {
      console.error(safe);
    }
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await release();
}
