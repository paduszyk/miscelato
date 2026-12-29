# Working on Miscelato

Build the bilingual catalogue described in [README.md](README.md). Keep the
site under `public/` with relative paths, native HTML, CSS, ES modules and JSON.
Keep it free of build steps, frameworks, CDNs and runtime dependencies.

## Work one step at a time

1. Inspect the actual Git history, staged and unstaged diffs, and untracked
   files before resuming. Preserve unrelated work. Each “continue” authorizes
   one more independently reviewable commit.
2. Split oversized steps before coding. Deliver only the first coherent
   change, including relevant tests and documentation.
3. Stage explicit paths with `git add -- <paths>`. Review the complete
   `git diff --cached` and run the checks below. Fix failures and repeat the
   checks before committing.
4. Use a concise imperative Conventional Commit subject in English. Never
   create empty, broken, WIP or fixup commits. If Git cannot commit, report
   the blocker and stop.
5. Report the commit, checks and any omissions, working-tree status and
   proposed next step. Wait for approval. After CI, pause for scope review.
   Propose separate small steps for each future feature before building it.

Do not amend, rewrite history, push, publish or change remotes without
explicit instructions. Allow Vercel preview deployments for pull requests only
after all repository checks pass. Do not change the production deployment
without explicit instructions.

## Protect the source

Read the README inside `Miscelato-recipes.zip` before importing. Treat the
export as read-only content. Keep the archive and extracted source outside
the worktree. Never copy the old application, Git internals or archive here.

Follow the content rules in [the technical guide](docs/README.md#content). Import only the two
unchanged recipe JSON files in the data step. Match translations by integer
`number`, never by position or name. Preserve supplied text and units.
Never invent translations, quantities or structured ingredient data. Import
only referenced original watercolors in the artwork step and verify every
mapping in both languages.

## Before each commit

- Run `git diff --cached --check` and verify the documentation agrees with
  the staged changes and with the other project instructions.
- With Node.js 24, run `node --test` once tests exist and
  `node --check public/assets/app.js` once that file exists.
- For visible changes, use the local HTTP preview in README.md. Check narrow
  and wide screens in both languages as they become available. Verify
  keyboard access and report any checks that could not run.
