---
title: "Node: Streaming JSONL Transform"
slug: node-streaming-jsonl-transform
filename: transform-jsonl.mjs
language: JavaScript
lang_badge: js
category: Data Processing
difficulty: Intermediate
lines: 24
runtime: "Node >= 18"
tags: ["jsonl", "streams", "cli", "pipeline"]
description: "Filter and map JSONL records from standard input to standard output while respecting stream backpressure."
gist_url: https://gist.github.com/brandonhimpfen/node-streaming-jsonl-transform
featured: true
code: |
  import readline from 'node:readline';
  import { pipeline } from 'node:stream/promises';
  
  async function* transformLines(source) {
    const rl = readline.createInterface({ input: source, crlfDelay: Infinity });
    for await (const line of rl) {
      if (!line.trim()) continue;
      const record = JSON.parse(line);
      if (record.active) {
        yield JSON.stringify({ id: record.id, updatedAt: new Date().toISOString() }) + '\n';
      }
    }
  }
  
  await pipeline(process.stdin, transformLines, process.stdout);
---

Using an `async function*` generator inside `stream/promises` `pipeline()` automatically manages high-water marks, error propagation, and stream cleanup if downstream consumers close early (e.g., piping into `head -n 20`).
