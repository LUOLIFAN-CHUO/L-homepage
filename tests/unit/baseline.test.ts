import assert from "node:assert/strict";
import test from "node:test";
import { currentDeployment, type Deployment, type PagesReader, type PagesSettings } from "../../scripts/baseline.ts";
import { attemptMarker, uncertainUpload } from "../../scripts/release.ts";

const settings: PagesSettings = {
  account: "a".repeat(32),
  project: "fixture",
  projectId: "12345678-1234-1234-1234-123456789012",
  hostname: "fixture.pages.dev",
  readToken: "fixture",
};
const successful: Deployment = {
  id: "provider-deployment",
  project_id: settings.projectId,
  environment: "production",
  aliases: [settings.hostname],
  latest_stage: { name: "deploy", status: "success", ended_on: "2026-12-07T09:00:00.123456Z" },
  deployment_trigger: { metadata: { branch: "main", commit_hash: "b".repeat(40) } },
};

function provider(deployment: Deployment | null, history: Deployment[] = [], id = settings.projectId): PagesReader {
  return {
    async project() {
      return { id, name: "fixture", subdomain: settings.hostname, production_branch: "main", canonical_deployment: deployment };
    },
    async *deployments() { yield* history; },
  };
}

test("recognizes an empty project and fails closed when production history disagrees", async () => {
  assert.equal(await currentDeployment(settings, provider(null)), null);
  await assert.rejects(currentDeployment(settings, provider(null, [successful])));
  await assert.rejects(currentDeployment(settings, provider(null, [], "different-project")));
});

test("takes the version and timestamp from the production alias", async () => {
  assert.deepEqual(await currentDeployment(settings, provider(successful)), {
    id: "provider-deployment", commit: "b".repeat(40), timestamp: "2026-12-07T09:00:00.123Z",
  });
  await assert.rejects(currentDeployment(settings, provider({ ...successful, aliases: ["another.pages.dev"] })));
});

test("accepts omitted aliases on the verified canonical production deployment", async () => {
  assert.equal((await currentDeployment(settings, provider({ ...successful, aliases: null })))?.id, successful.id);
});

test("treats an interrupted upload as uncertain until GitHub or Pages confirms it", () => {
  const step = { name: "Upload static site", started_at: "2026-12-07T09:00:00Z", conclusion: "cancelled" };
  assert.equal(uncertainUpload([step]), true);
  assert.equal(uncertainUpload([{ ...step, conclusion: "skipped" }]), false);
  assert.equal(uncertainUpload([step, { ...step, name: "Verify production", conclusion: "success" }]), false);
  assert.equal(attemptMarker({ run: 42, number: 3 }), "github-actions:42:3");
});
