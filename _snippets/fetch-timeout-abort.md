---
title: "Typed Fetch Wrapper with AbortSignal Timeout & JSON Guard"
description: "Zero-dependency browser and Node.js 20+ fetch helper that enforces request timeouts, checks HTTP status codes, and parses JSON safely."
language: "JavaScript"
rouge_lang: "javascript"
runtime: "ES2023 / Node 20+"
category: "Networking"
filename: "fetchJson.js"
tags: [fetch, timeout, abortcontroller, async]
gist_url: "https://gist.github.com/brandonhimpfen"
updated: 2026-12-03
code: |
  export class HttpError extends Error {
    constructor(status, statusText, body) {
      super(`HTTP ${status} ${statusText}`);
      this.name = "HttpError";
      this.status = status;
      this.body = body;
    }
  }

  export async function fetchJson(url, { timeoutMs = 8000, headers = {}, ...options } = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error("Request timed out")), timeoutMs);

    try {
      const response = await fetch(url, {
        ...options,
        headers: { Accept: "application/json", ...headers },
        signal: controller.signal,
      });

      const text = await response.text();
      const data = text ? JSON.parse(text) : null;

      if (!response.ok) {
        throw new HttpError(response.status, response.statusText, data);
      }
      return data;
    } finally {
      clearTimeout(timer);
    }
  }
---

### Usage Notes

Always clears the timeout handle in `finally` to avoid dangling timers in short-lived Node.js scripts or serverless workers.
