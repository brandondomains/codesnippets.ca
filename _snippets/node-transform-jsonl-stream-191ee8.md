---
title: "Stream-transform JSONL/NDJSON in Node.js with filter/map style processing, stdin to stdout, and proper backpressure handling (no deps)."
description: "Self-contained Node Transform Jsonl Stream code snippet synced from GitHub Gist."
language: "JavaScript"
rouge_lang: "javascript"
category: "GitHub Gist"
filename: "node-transform-jsonl-stream.js"
tags: ["javascript"]
gist_id: "191ee8ea404103ec34e61243ed2bfc36"
gist_url: "https://gist.github.com/brandonhimpfen/191ee8ea404103ec34e61243ed2bfc36"
updated: 2026-05-13
synced_from_gist: true
code: |2
  #!/usr/bin/env node
  /**
   * Stream-transform JSONL (NDJSON) from stdin to stdout with backpressure.
   *
   * Features:
   * - Reads JSONL from stdin
   * - Parses one JSON object per line
   * - Applies transform/filter logic
   * - Writes JSONL to stdout
   * - Respects stdout backpressure
   * - No dependencies
   *
   * Usage:
   *   cat input.jsonl | node node-transform-jsonl-stream.js > output.jsonl
   *
   * Example:
   *   cat input.jsonl | node node-transform-jsonl-stream.js
   */

  const readline = require("readline");
  const { once } = require("events");

  async function writeLine(line) {
    if (!process.stdout.write(line + "\n")) {
      await once(process.stdout, "drain");
    }
  }

  async function transformRecord(record) {
    // Example filter:
    // Skip records marked inactive
    if (record.active === false) {
      return null;
    }

    // Example map:
    return {
      ...record,
      processed_at: new Date().toISOString(),
    };
  }

  async function main() {
    const rl = readline.createInterface({
      input: process.stdin,
      crlfDelay: Infinity,
    });

    let lineNum = 0;

    try {
      for await (const line of rl) {
        lineNum += 1;

        // Skip blank lines
        if (!line.trim()) {
          continue;
        }

        let record;
        try {
          record = JSON.parse(line);
        } catch (err) {
          throw new Error(`Invalid JSON on line ${lineNum}: ${err.message}`);
        }

        const transformed = await transformRecord(record);

        // Null means "filtered out"
        if (transformed === null || transformed === undefined) {
          continue;
        }

        await writeLine(JSON.stringify(transformed));
      }
    } finally {
      rl.close();
    }
  }

  main().catch((err) => {
    console.error("ERROR:", err && err.stack ? err.stack : err);
    process.exit(1);
  });
---
