---
title: "Reusable Bash argument parser supporting boolean flags, --key=value options, --key value options, positional arguments, and help output."
description: "Self-contained Bash Parse Arguments code snippet synced from GitHub Gist."
language: "Bash"
rouge_lang: "bash"
category: "GitHub Gist"
filename: "bash-parse-arguments.sh"
tags: ["bash"]
gist_id: "3a3e03facbea7984e79d266c9bd7d9ee"
gist_url: "https://gist.github.com/brandonhimpfen/3a3e03facbea7984e79d266c9bd7d9ee"
updated: 2026-12-07
synced_from_gist: true
code: |2
  #!/usr/bin/env bash

  set -Eeuo pipefail

  # Defaults
  VERBOSE=false
  DRY_RUN=false
  OUTPUT="output.txt"
  FORMAT="json"

  POSITIONAL_ARGS=()

  usage() {
      cat <<'EOF'
  Usage:
    ./script.sh [options] [arguments...]

  Options:
    -v, --verbose       Enable verbose output
    -n, --dry-run       Preview without making changes
    -o, --output FILE  Set output file
    -f, --format VALUE Set output format
    -h, --help          Show this help message

  Examples:
    ./script.sh --verbose
    ./script.sh --output=report.txt
    ./script.sh --output report.txt --format json
    ./script.sh --dry-run input.csv
  EOF
  }

  die() {
      printf 'Error: %s\n' "$*" >&2
      exit 1
  }

  parse_args() {
      while (($#)); do
          case "$1" in
              -v|--verbose)
                  VERBOSE=true
                  ;;

              -n|--dry-run)
                  DRY_RUN=true
                  ;;

              -o|--output)
                  (($# >= 2)) || die "Missing value for $1"
                  OUTPUT="$2"
                  shift
                  ;;

              --output=*)
                  OUTPUT="${1#*=}"
                  [[ -n "$OUTPUT" ]] || die "Output cannot be empty"
                  ;;

              -f|--format)
                  (($# >= 2)) || die "Missing value for $1"
                  FORMAT="$2"
                  shift
                  ;;

              --format=*)
                  FORMAT="${1#*=}"
                  [[ -n "$FORMAT" ]] || die "Format cannot be empty"
                  ;;

              -h|--help)
                  usage
                  exit 0
                  ;;

              --)
                  shift
                  POSITIONAL_ARGS+=("$@")
                  break
                  ;;

              -*)
                  die "Unknown option: $1"
                  ;;

              *)
                  POSITIONAL_ARGS+=("$1")
                  ;;
          esac

          shift
      done
  }

  parse_args "$@"

  # Example usage
  printf 'Verbose: %s\n' "$VERBOSE"
  printf 'Dry run: %s\n' "$DRY_RUN"
  printf 'Output:  %s\n' "$OUTPUT"
  printf 'Format:  %s\n' "$FORMAT"

  if ((${#POSITIONAL_ARGS[@]})); then
      printf 'Arguments:\n'
      printf '  %s\n' "${POSITIONAL_ARGS[@]}"
  fi
---
