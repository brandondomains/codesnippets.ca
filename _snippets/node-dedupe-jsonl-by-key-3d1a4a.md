---
title: "Deduplicate JSONL/NDJSON records by key while streaming in Node.js, with backpressure-safe stdout and optional nested key paths (no deps)."
description: "Self-contained Node Dedupe Jsonl By Key code snippet synced from GitHub Gist."
language: "JavaScript"
rouge_lang: "javascript"
category: "GitHub Gist"
filename: "node-dedupe-jsonl-by-key.js"
tags: ["javascript"]
gist_id: "3d1a4a4492943b972e351759b9409d8d"
gist_url: "https://gist.github.com/brandonhimpfen/3d1a4a4492943b972e351759b9409d8d"
updated: 2026-05-13
synced_from_gist: true
code: |2
  #!/usr/bin/env node
  /**
   * Deduplicate JSONL (NDJSON) records by key while streaming.
   *
   * Features:
   * - Reads JSONL from stdin
   * - Parses one JSON object per line
   * - Deduplicates by a chosen key
   * - Supports nested keys like: user.id
   * - Writes unique records to stdout
   * - Handles stdout backpressure
   * - No dependencies
   *
   * Usage:
   *   cat input.jsonl | node node-dedupe-jsonl-by-key.js --key=id > output.jsonl
   *   cat input.jsonl | node node-dedupe-jsonl-by-key.js --key=user.id > output.jsonl
   *
   * Notes:
   * - This keeps the FIRST record seen for each key.
   * - Uses an in-memory Set of seen keys, so memory usage grows with the
   *   number of unique keys.
   */

  const readline = require("readline");
  const { once } = require("events");

  function usage() {
    console.error(`Usage: node node-dedupe-jsonl-by-key.js --key=<field>

  Examples:
    cat input.jsonl | node node-dedupe-jsonl-by-key.js --key=id > output.jsonl
    cat input.jsonl | node node-dedupe-jsonl-by-key.js --key=user.id > output.jsonl
  `);
  }

  function parseArgs(argv) {
    const args = {
      key: null,
      help: false,
    };

    for (const arg of argv.slice(2)) {
      if (arg.startsWith("--key=")) {
        args.key = arg.split("=", 2)[1];
        continue;
      }

      if (arg === "-h" || arg === "--help") {
        args.help = true;
        continue;
      }

      throw new Error(`Unknown argument: ${arg}`);
    }

    return args;
  }

  function getByPath(obj, keyPath) {
    const parts = keyPath.split(".");
    let cur = obj;

    for (const part of parts) {
      if (cur == null || typeof cur !== "object" || !(part in cur)) {
        return undefined;
      }
      cur = cur[part];
    }

    return cur;
  }

  function makeSeenKey(value) {
    // Normalize key values into a stable string for Set membership.
    if (value === null) return "null";
    if (value === undefined) return "undefined";

    switch (typeof value) {
      case "string":
        return `str:${value}`;
      case "number":
        return `num:${value}`;
      case "boolean":
        return `bool:${value}`;
      case "object":
        return `obj:${JSON.stringify(value)}`;
      default:
        return `${typeof value}:${String(value)}`;
    }
  }

  async function writeLine(line) {
    if (!process.stdout.write(line + "\n")) {
      await once(process.stdout, "drain");
    }
  }

  async function main() {
    const args = parseArgs(process.argv);

    if (args.help || !args.key) {
      usage();
      process.exit(args.help ? 0 : 2);
    }

    const rl = readline.createInterface({
      input: process.stdin,
      crlfDelay: Infinity,
    });

    const seen = new Set();
    let lineNum = 0;
    let kept = 0;
    let skipped = 0;

    try {
      for await (const line of rl) {
        lineNum += 1;

        if (!line.trim()) {
          continue;
        }

        let record;
        try {
          record = JSON.parse(line);
        } catch (err) {
          throw new Error(`Invalid JSON on line ${lineNum}: ${err.message}`);
        }

        const keyValue = getByPath(record, args.key);
        const seenKey = makeSeenKey(keyValue);

        if (seen.has(seenKey)) {
          skipped += 1;
          continue;
        }

        seen.add(seenKey);
        kept += 1;
        await writeLine(JSON.stringify(record));
      }
    } finally {
      rl.close();
    }

    console.error(`Done. Kept: ${kept}. Skipped duplicates: ${skipped}.`);
  }

  main().catch((err) => {
    console.error("ERROR:", err && err.stack ? err.stack : err);
    process.exit(1);
  });
---
