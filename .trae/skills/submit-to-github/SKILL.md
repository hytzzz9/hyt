---
name: submit-to-github
description: Commit and push this project to its GitHub repository over SSH. Use when the user asks to submit to GitHub, 提交到 GitHub, commit, or push this project.
---

# Submit to GitHub

Commit the current project and push it to `https://github.com/hytzzz9/houyutong.git` using the SSH identity already configured for GitHub.

1. Inspect the repository with `git status --short --branch`, `git diff`, `git diff --cached`, and `git log -5 --oneline`.
2. Review all changed and untracked files. Do not commit logs, caches, credentials, or unrelated files. Stage intended files by explicit path.
3. Create a new commit with a concise message that follows the repository's existing style. Never amend an existing commit, skip hooks, or bypass signing.
4. Use `git@github.com:hytzzz9/houyutong.git` for the push so authentication uses the configured SSH public key. Do not change SSH keys or global Git configuration.
5. Push the current branch without force. Set its upstream when needed, then run `git status --short --branch` to confirm the result.
6. Report the commit hash, pushed branch, and any intentionally uncommitted files.
