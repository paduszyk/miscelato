import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const tagPattern = /^v(\d+)\.(\d+)\.(\d+)$/;

export function releaseLevel(commits) {
  let level = null;
  for (const { subject, body = "" } of commits) {
    const match = /^(\w+)(\([^)]*\))?(!)?:\s/.exec(subject);
    if (!match) continue;
    if (match[3] || /^BREAKING[ -]CHANGE:/m.test(body)) return "major";
    if (match[1] === "feat") level = "minor";
    else if (match[1] === "fix" && !level) level = "patch";
  }
  return level;
}

export function nextVersion(latestTag, commits) {
  const level = releaseLevel(commits);
  if (!level) return null;
  const [major, minor, patch] = (tagPattern.exec(latestTag ?? "v0.0.0") ?? []).slice(1).map(Number);
  if (level === "major") return `v${major + 1}.0.0`;
  if (level === "minor") return `v${major}.${minor + 1}.0`;
  return `v${major}.${minor}.${patch + 1}`;
}

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}

function latestReleaseTag() {
  const tags = git("tag", "--list", "v*", "--merged", "HEAD")
    .split("\n")
    .filter(tag => tagPattern.test(tag))
    .sort((a, b) => {
      const [x, y] = [a, b].map(tag => tagPattern.exec(tag).slice(1).map(Number));
      return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
    });
  return tags.at(-1) ?? null;
}

function commitsSince(tag) {
  const range = tag ? [`${tag}..HEAD`] : [];
  return git("log", "--format=%s%x1f%b%x1e", ...range)
    .split("\x1e")
    .map(entry => entry.trim())
    .filter(Boolean)
    .map(entry => {
      const [subject, body] = entry.split("\x1f");
      return { subject, body };
    });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const latest = latestReleaseTag();
  const next = nextVersion(latest, commitsSince(latest));
  const lines = [`tag=${next ?? ""}`, `latest=${latest ?? ""}`];
  console.log(lines.join("\n"));
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, lines.join("\n") + "\n");
}
