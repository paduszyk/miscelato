import assert from "node:assert/strict";
import test from "node:test";

import { nextVersion } from "../scripts/release.mjs";

const commit = (subject, body = "") => ({ subject, body });

test("fixes bump the patch version and features the minor version", () => {
  assert.equal(nextVersion("v1.2.3", [commit("fix: correct count")]), "v1.2.4");
  assert.equal(nextVersion("v1.2.3", [commit("fix: a"), commit("feat(ui): b")]), "v1.3.0");
});

test("breaking changes bump the major version", () => {
  assert.equal(nextVersion("v1.2.3", [commit("feat!: drop")]), "v2.0.0");
  assert.equal(nextVersion("v1.2.3", [commit("fix: a", "BREAKING CHANGE: x")]), "v2.0.0");
});

test("other commit types do not release", () => {
  assert.equal(nextVersion("v1.2.3", [commit("docs: a"), commit("chore: b")]), null);
});

test("the first release starts from v0.0.0", () => {
  assert.equal(nextVersion(null, [commit("feat: first")]), "v0.1.0");
});
