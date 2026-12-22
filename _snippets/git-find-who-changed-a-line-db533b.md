---
title: "Practical Git commands for tracing line-level changes, identifying authors, inspecting commit history, and tracking how code evolved using git blame and git log -L."
description: "Self-contained Git Find Who Changed A Line code snippet synced from GitHub Gist."
language: "Markdown"
rouge_lang: "markdown"
category: "GitHub Gist"
filename: "git-find-who-changed-a-line.md"
tags: ["markdown"]
gist_id: "db533beb8c7410a3b774636336c1dbdd"
gist_url: "https://gist.github.com/brandonhimpfen/db533beb8c7410a3b774636336c1dbdd"
updated: 2026-12-21
synced_from_gist: true
code: |2
  # Git: Find who changed a line
  #
  # Use git blame and git log -L to identify who modified
  # specific lines and inspect their historical changes.


  # 1. Show who last modified each line in a file

  git blame src/app.py


  # 2. Show line authorship for a specific range

  git blame -L 20,40 src/app.py


  # 3. Show line authorship for a specific line

  git blame -L 25,25 src/app.py


  # 4. Show full commit hashes

  git blame --no-abbrev src/app.py


  # 5. Ignore whitespace changes

  git blame -w src/app.py


  # 6. Show commit details for a specific line

  git blame -L 25,25 src/app.py


  # Copy the commit hash from the output, then inspect it:

  git show <commit-hash>


  # 7. Show the commit that last changed a specific line range

  git log -L 20,40:src/app.py


  # 8. Track the history of a specific function

  git log -L :function_name:src/app.py


  # 9. Track the history of a method using a regular expression

  git log -L '/def function_name/,/^$/':src/app.py


  # 10. Show a concise file history

  git log --oneline --follow -- src/app.py


  # 11. Show commits affecting a specific file

  git log --follow -- src/app.py


  # 12. Show a specific author's changes to a file

  git log --author="Jane Smith" --oneline -- src/app.py


  # 13. Inspect a commit with its patch

  git show --format=fuller --stat <commit-hash>

  git show --format=fuller <commit-hash>


  # 14. Compare a file between two commits

  git diff <older-commit> <newer-commit> -- src/app.py


  # 15. Blame a file as it existed in an earlier commit

  git blame <commit-hash> -- src/app.py


  # 16. Follow a line's history across file renames

  git blame --follow src/app.py
---
