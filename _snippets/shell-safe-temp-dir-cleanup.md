---
title: "Shell: Safe Temporary Directory Cleanup"
slug: shell-safe-temp-dir-cleanup
filename: tempdir.sh
language: Bash
lang_badge: sh
category: CLI Utilities
difficulty: Beginner
lines: 15
runtime: "POSIX / Bash"
tags: ["bash", "mktemp", "trap", "cleanup"]
description: "Create an isolated temporary working directory and guarantee cleanup on normal exit, errors, or signals."
gist_url: https://gist.github.com/brandonhimpfen/shell-safe-temp-dir-cleanup
featured: false
code: |
  #!/usr/bin/env bash
  set -euo pipefail
  
  WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/build.XXXXXX")"
  cleanup() {
    rm -rf -- "${WORK_DIR}"
  }
  trap cleanup EXIT INT TERM
  
  echo "Working inside ${WORK_DIR}"
  printf '{"ok":true}\n' > "${WORK_DIR}/manifest.json" 
---

Registering the `trap` immediately after `mktemp -d` ensures the directory is removed even if a subsequent command aborts under `set -e`.
