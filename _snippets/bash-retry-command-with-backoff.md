---
title: "Bash: Retry a Command with Backoff"
slug: bash-retry-command-with-backoff
filename: retry.sh
language: Bash
lang_badge: sh
category: CLI Utilities
difficulty: Beginner
lines: 22
runtime: "Bash >= 4.0"
tags: ["bash", "retry", "backoff", "automation"]
description: "Retry a flaky shell command with exponential backoff delays and clear stderr logging."
gist_url: https://gist.github.com/brandonhimpfen/bash-retry-command-with-backoff
featured: false
code: |
  #!/usr/bin/env bash
  set -euo pipefail
  
  retry() {
    local max_attempts="${1}"; shift
    local delay=1
    local attempt=1
  
    until "$@"; do
      if (( attempt >= max_attempts )); then
        echo "Command failed after ${attempt} attempts: $*" >&2
        return 1
      fi
      echo "Attempt ${attempt}/${max_attempts} failed; retrying in ${delay}s..." >&2
      sleep "${delay}"
      ((attempt++))
      ((delay *= 2))
    done
  }
  
  # Example: retry 4 curl -fsSL https://example.com/healthz
---

Works safely inside scripts with `set -e` because `until "$@"` evaluates the command in a conditional context, suppressing immediate exit until `max_attempts` is exhausted.
