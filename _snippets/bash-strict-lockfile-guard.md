---
title: "Strict Bash Boilerplate with Flock Singleton Guard"
description: "Production cron and deployment script template combining strict error flags, cleanup traps, and non-blocking flock concurrency protection."
language: "Bash"
rouge_lang: "bash"
runtime: "Bash 4+ / util-linux"
category: "Operations"
filename: "safe_job.sh"
tags: [bash, cron, flock, devops]
gist_url: "https://gist.github.com/brandonhimpfen"
updated: 2026-11-22
code: |
  #!/usr/bin/env bash
  set -Eeuo pipefail
  IFS=$'\n\t'

  LOCK_FILE="/tmp/$(basename "$0").lock"
  TMP_DIR="$(mktemp -d)"

  cleanup() {
    rm -rf "$TMP_DIR"
  }
  trap cleanup EXIT INT TERM

  exec 9>"$LOCK_FILE"
  if ! flock -n 9; then
    printf '[%s] Another instance is already running. Exiting.\n' "$(date -u +%FT%TZ)" >&2
    exit 0
  fi

  printf '[%s] Starting job in %s\n' "$(date -u +%FT%TZ)" "$TMP_DIR"
  # Place idempotent job commands below
---

### Usage Notes

Because file descriptor `9` stays open for the lifetime of the shell process, the kernel automatically releases the lock even if the script terminates unexpectedly.
