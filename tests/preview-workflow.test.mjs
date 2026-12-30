import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("Vercel preview workflow leaves pull request comments to Vercel", async () => {
  const workflow = await readFile(
    new URL("../.github/workflows/preview.yml", import.meta.url),
    "utf8",
  );
  assert.match(workflow, /pull-requests:\s*read/);
  assert.doesNotMatch(workflow, /pull-requests:\s*write/);
  assert.doesNotMatch(workflow, /\bgh\s+pr\s+comment\b/);
  assert.match(workflow, /--meta githubDeployment=1/);
  assert.match(workflow, /echo "Preview: \$deployment_url" >> "\$GITHUB_STEP_SUMMARY"/);
});
