import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { identity, slugPattern, type ProjectIdentity } from "../src/content/model.ts";
import { parseMarkdown } from "../src/content/read.ts";

const exec = promisify(execFile);
const apiOrigin = "https://api.cloudflare.com/client/v4";
export const commitPattern = /^[0-9a-f]{40}$/;

interface Stage {
  name: string;
  status: string;
  ended_on?: string;
}

export interface Deployment {
  id: string;
  project_id: string;
  environment: string;
  aliases?: string[] | null;
  latest_stage: Stage;
  deployment_trigger?: { metadata?: { branch?: string; commit_hash?: string; commit_message?: string } };
}
interface PagesProject {
  id: string;
  name: string;
  subdomain: string;
  production_branch: string;
  canonical_deployment?: Deployment | null;
}

export interface PagesSettings {
  account: string;
  project: string;
  projectId: string;
  hostname: string;
  readToken: string;
}

export interface Baseline {
  schemaVersion: 1;
  siteKey: string;
  state: "initial" | "published";
  deploymentId: string | null;
  sourceCommit: string | null;
  publishedAt: string | null;
  entries: ProjectIdentity[];
}

export function loadLocalSettings(root: string) {
  try {
    process.loadEnvFile(join(root, ".local/deployment.env"));
  } catch (error) {
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error;
  }
}

export function pagesSettings(env = process.env): PagesSettings {
  const account = env.CLOUDFLARE_ACCOUNT_ID ?? "";
  const project = env.CF_PAGES_PROJECT_NAME ?? "";
  const projectId = env.CF_PAGES_PROJECT_ID ?? "";
  const hostname = env.CF_PAGES_HOSTNAME ?? "";
  const readToken = env.CF_PAGES_READ_TOKEN ?? "";
  if (!/^[0-9a-f]{32}$/i.test(account) || !/^[a-z0-9][a-z0-9-]*$/.test(project)
    || !/^[\da-f-]{36}$/i.test(projectId) || !/^[a-z0-9][a-z0-9-]*\.pages\.dev$/.test(hostname)
    || !readToken || /\s/.test(readToken)) throw new Error("Cloudflare Pages settings");
  return { account, project, projectId, hostname, readToken };
}

export type PagesReader = {
  project: () => Promise<PagesProject>;
  deployments: () => AsyncIterable<Deployment>;
};

export function pagesReader(settings: PagesSettings, fetcher = fetch): PagesReader {
  const endpoint = `${apiOrigin}/accounts/${settings.account}/pages/projects/${settings.project}`;
  async function get<T>(suffix: string): Promise<T> {
    const response = await fetcher(endpoint + suffix, {
      headers: { Authorization: `Bearer ${settings.readToken}` },
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Pages API status ${response.status}`);
    const payload = await response.json() as { success?: boolean; result?: T };
    if (payload.success !== true || payload.result === undefined) throw new Error("Invalid Pages response");
    return payload.result;
  }
  return {
    project: () => get<PagesProject>(""),
    async *deployments() {
      const pageSize = 25;
      for (let page = 1; page <= 100; page++) {
        const records = await get<Deployment[]>(`/deployments?env=production&page=${page}&per_page=${pageSize}`);
        if (!Array.isArray(records)) throw new Error("Invalid deployments");
        yield* records;
        if (records.length < pageSize) return;
      }
      throw new Error("More deployment records than expected");
    },
  };
}

export function deploymentStatus(deployment: Deployment): "success" | "failed" | "pending" {
  const stage = deployment.latest_stage;
  if (stage?.name === "deploy" && stage.status === "success") return "success";
  if (stage && ["failure", "failed", "canceled", "skipped"].includes(stage.status)) return "failed";
  return "pending";
}

export async function currentDeployment(settings: PagesSettings, reader: PagesReader) {
  const project = await reader.project();
  if (project?.id !== settings.projectId || project.name !== settings.project
    || project.subdomain !== settings.hostname || project.production_branch !== "main") {
    throw new Error("Pages project did not match the configured project");
  }
  const deployment = project.canonical_deployment;
  if (deployment === undefined || deployment === null) {
    for await (const record of reader.deployments()) {
      if (record.project_id !== settings.projectId || record.environment !== "production"
        || deploymentStatus(record) !== "failed") throw new Error("Production deployment history is not empty");
    }
    return null;
  }
  const metadata = deployment.deployment_trigger?.metadata;
  if (!deployment.id || deployment.project_id !== settings.projectId || deployment.environment !== "production"
    || deploymentStatus(deployment) !== "success"
    || (deployment.aliases != null && !deployment.aliases.some((alias) =>
      alias === settings.hostname || alias === `https://${settings.hostname}`))
    || metadata?.branch !== "main" || !commitPattern.test(metadata.commit_hash ?? "")) {
    throw new Error("Unable to verify the production deployment");
  }
  const timestamp = deployment.latest_stage.ended_on;
  if (!timestamp || !Number.isFinite(Date.parse(timestamp))) throw new Error("Invalid deployment timestamp");
  return { id: deployment.id, commit: metadata.commit_hash!, timestamp: new Date(timestamp).toISOString() };
}

export async function git(root: string, args: string[]): Promise<string> {
  const { stdout } = await exec("git", args, { cwd: root, timeout: 30_000, maxBuffer: 8 * 1024 * 1024 });
  return stdout.trim();
}

async function repository(root: string): Promise<string> {
  const remote = await git(root, ["remote", "get-url", "origin"]);
  const match = /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([\w.-]+\/[\w.-]+?)(?:\.git)?$/i.exec(remote);
  if (!match || (process.env.GITHUB_REPOSITORY && process.env.GITHUB_REPOSITORY.toLowerCase() !== match[1].toLowerCase())) {
    throw new Error("The origin must match the GitHub repository");
  }
  return match[1];
}

async function releaseEntries(root: string, commit: string): Promise<ProjectIdentity[]> {
  await git(root, ["fetch", "--quiet", "--no-tags", "origin", "refs/heads/main:refs/remotes/origin/main"]);
  await git(root, ["merge-base", "--is-ancestor", commit, "refs/remotes/origin/main"]);
  return entriesAtCommit(root, commit);
}

export async function entriesAtCommit(root: string, commit: string): Promise<ProjectIdentity[]> {
  const gitPaths = await git(root, ["ls-tree", "-rz", "--name-only", commit, "--", "src/content/projects/"]);
  const paths = gitPaths ? gitPaths.split("\0").filter((file) => /\.mdx?$/i.test(file)) : [];
  const entries: ProjectIdentity[] = [];
  for (const path of paths) {
    const { data } = parseMarkdown(await git(root, ["show", `${commit}:${path}`]));
    if (typeof data.slug !== "string" || !slugPattern.test(data.slug)
      || data.status !== "published" || data.kind !== "project" || data.schemaVersion !== 1) {
      throw new Error("Invalid entry in the published commit");
    }
    const entry = identity(data.slug);
    if (path !== entry.sourcePath) throw new Error("Published slug and source path disagree");
    entries.push(entry);
  }
  return entries.sort((a, b) => a.slug < b.slug ? -1 : Number(a.slug !== b.slug));
}

export async function syncBaseline(
  root: string, settings: PagesSettings, reader = pagesReader(settings),
): Promise<Baseline> {
  const repo = await repository(root);
  const current = await currentDeployment(settings, reader);
  const entries = current ? await releaseEntries(root, current.commit) : [];
  const baseline: Baseline = {
    schemaVersion: 1,
    siteKey: `${repo}:${settings.projectId}`,
    state: current ? "published" : "initial",
    deploymentId: current?.id ?? null,
    sourceCommit: current?.commit ?? null,
    publishedAt: current?.timestamp ?? null,
    entries,
  };
  const directory = join(root, ".local");
  const temporary = join(directory, `baseline-${randomUUID()}.json`);
  await mkdir(directory, { recursive: true });
  try {
    await writeFile(temporary, JSON.stringify(baseline) + "\n", { mode: 0o600 });
    await rename(temporary, join(directory, "published-baseline.json"));
  } finally {
    await rm(temporary, { force: true });
  }
  return baseline;
}
