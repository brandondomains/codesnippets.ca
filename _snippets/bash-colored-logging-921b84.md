---
title: "Reusable Bash logging helpers with colored INFO, WARN, ERROR, and DEBUG messages, timestamps, stderr output, and automatic color detection."
description: "Self-contained Bash Colored Logging code snippet synced from GitHub Gist."
language: "Bash"
rouge_lang: "bash"
category: "GitHub Gist"
filename: "bash-colored-logging.sh"
tags: ["bash"]
gist_id: "921b84a93ed9a6d72067f820b38d11d3"
gist_url: "https://gist.github.com/brandonhimpfen/921b84a93ed9a6d72067f820b38d11d3"
updated: 2026-12-07
synced_from_gist: true
code: |2

  #!/usr/bin/env bash
  #
  # Colored Bash Logging Helpers
  #
  # Provides:
  #   log_info
  #   log_warn
  #   log_error
  #   log_debug
  #
  # Features:
  # - Colored log levels
  # - Timestamps
  # - stderr output for warnings and errors
  # - Automatic color detection
  # - Optional debug logging
  # - No external dependencies
  #
  # Usage:
  #   source ./bash-colored-logging.sh
  #
  #   log_info "Application started"
  #   log_warn "Configuration file not found"
  #   log_error "Unable to connect to database"
  #   log_debug "Processing request"
  #
  # Enable debug logging:
  #   LOG_LEVEL=DEBUG ./script.sh

  # ---------------------------------------------------------------------------
  # Configuration
  # ---------------------------------------------------------------------------

  LOG_LEVEL="${LOG_LEVEL:-INFO}"

  # Disable colors when output is redirected or NO_COLOR is set.
  if [[ -t 2 && -z "${NO_COLOR:-}" ]]; then
      COLOR_RESET=$'\033[0m'
      COLOR_INFO=$'\033[32m'
      COLOR_WARN=$'\033[33m'
      COLOR_ERROR=$'\033[31m'
      COLOR_DEBUG=$'\033[36m'
  else
      COLOR_RESET=''
      COLOR_INFO=''
      COLOR_WARN=''
      COLOR_ERROR=''
      COLOR_DEBUG=''
  fi

  # ---------------------------------------------------------------------------
  # Internal logging function
  # ---------------------------------------------------------------------------

  _log() {
      local level="$1"
      local color="$2"
      local message="$3"
      local timestamp

      timestamp="$(date '+%Y-%m-%d %H:%M:%S')"

      printf '%s [%b%s%b] %s\n' \
          "$timestamp" \
          "$color" \
          "$level" \
          "$COLOR_RESET" \
          "$message" >&2
  }

  # ---------------------------------------------------------------------------
  # Public logging functions
  # ---------------------------------------------------------------------------

  log_info() {
      _log "INFO" "$COLOR_INFO" "$*"
  }

  log_warn() {
      _log "WARN" "$COLOR_WARN" "$*"
  }

  log_error() {
      _log "ERROR" "$COLOR_ERROR" "$*"
  }

  log_debug() {
      [[ "$LOG_LEVEL" == "DEBUG" ]] || return 0

      _log "DEBUG" "$COLOR_DEBUG" "$*"
  }

  # ---------------------------------------------------------------------------
  # Example usage
  # ---------------------------------------------------------------------------

  if [[ "${BASH_SOURCE[0]}" == "$0" ]]; then
      log_info "Application started"
      log_warn "Configuration file not found"
      log_error "Unable to connect to database"
      log_debug "This message only appears when LOG_LEVEL=DEBUG"
  fi
---
