---
name: finish
description: Wrap up the current piece of work - commit it to a new branch, push the branch, merge it into main with a merge commit, push main, then delete the branch locally and on GitHub. Use when the user says "finish", "/finish", or asks to commit, publish, merge and delete.
---

# Finish

Ship the work from this conversation to `main` through a short-lived branch.

## 1. Decide what goes in

- Run `git status --short` and `git diff --stat`.
- Commit **only files changed for this task**. Files that were already modified
  before the task started (check the git status snapshot at the start of the
  conversation) or that you didn't touch are left uncommitted. Mention them to
  the user at the end.
- Never commit `.env.local`, `.claude/settings.local.json` or other secrets.
- Before committing, run `npm run typecheck` and `npx eslint <changed files>`.
  Stop and report if they fail.
- If the change adds a feature or file, make sure `CLAUDE.md` (and
  `documentation/` + `documentation/appendix.md`, if relevant) are updated.

## 2. Branch and commit

- Pick a short kebab-case branch name describing the work (e.g.
  `dev-seed-content`). Make sure it doesn't already exist.
- `git switch -c <branch>` from `main` (uncommitted changes carry over).
- `git add <specific files>` (never `git add -A`) and commit with a clear,
  imperative one-line summary, an optional body, and the attribution lines
  from the system reminder.

## 3. Publish the branch

- `git push -u origin <branch>`. Retry network errors up to 4 times.

## 4. Merge into main

- `git switch main` and `git pull --ff-only origin main`.
- `git merge --no-ff <branch> -m "Merge branch '<branch>': <short summary>"`,
  matching the existing history style.
- `git push origin main`.
- On a merge conflict, stop and ask the user. Don't force anything.

## 5. Delete the branch

- `git branch -d <branch>` (lowercase `-d`, so it refuses if unmerged).
- `git push origin --delete <branch>`.

## 6. Report

Tell the user the branch name, the commit summary, that `main` is pushed, and
list any files left uncommitted on purpose.
