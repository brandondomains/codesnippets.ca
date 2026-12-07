---
title: "Merge multiple JSONL/NDJSON files into one output stream in Node.js, preserving line order within each file and handling backpressure safely (no deps)."
description: "Self-contained Node Merge Jsonl Files code snippet synced from GitHub Gist."
language: "JavaScript"
rouge_lang: "javascript"
category: "GitHub Gist"
filename: "node-merge-jsonl-files.js"
tags: ["javascript"]
gist_id: "934d5a9e92375798b966ffd5be3af624"
gist_url: "https://gist.github.com/brandonhimpfen/934d5a9e92375798b966ffd5be3af624"
updated: 2026-05-13
synced_from_gist: true
code: |2
  #!/usr/bin/env node
  /**
   * Merge multiple JSONL (NDJSON) files into one output stream safely.
   *
   * Features:
   * - Reads files one at a time
   * - Preserves line order within each file
   * - Streams to stdout with backpressure handling
   * - Skips blank lines
   * - Optional JSON validation per line
   * - No dependencies
   *
   * Usage:
   *   node node-merge-jsonl-files.js file1.jsonl file2.jsonl > merged.jsonl
   *
   * Optional:
   *   --validate-json   Validate each line before writing
   */

  const fs = require("fs");
  const path = require("path");
  const readline = require("readline");
  const { once } = require("events");

  function usage() {
    console.error(`Usage: node node-merge-jsonl-files.js [--validate-json] <file1.jsonl> <file2.jsonl> ...

  Examples:
    node node-merge-jsonl-files.js a.jsonl b.jsonl > merged.jsonl
    node node-merge-jsonl-files.js --validate-json a.jsonl b.jsonl > merged.jsonl
  `);
  }

  function parseArgs(argv) {
    const args = {
      files: [],
      validateJson: false,
      help: false,
    };

    for (const arg of argv.slice(2)) {
      if (arg === "--validate-json") {
        args.validateJson = true;
        continue;
      }

      if (arg === "-h" || arg === "--help") {
        args.help = true;
        continue;
      }

      args.files.push(arg);
    }

    return args;
  }

  async function writeLine(line) {
    if (!process.stdout.write(line + "\n")) {
      await once(process.stdout, "drain");
    }
  }

  async function mergeFile(filePath, { validateJson = false } = {}) {
    const abs = path.resolve(filePath);

    const stream = fs.createReadStream(abs, { encoding: "utf8" });
    const rl = readline.createInterface({
      input: stream,
      crlfDelay: Infinity,
    });

    let lineNum = 0;

    try {
      for await (const line of rl) {
        lineNum += 1;

        if (!line.trim()) {
          continue;
        }

        if (validateJson) {
          try {
            JSON.parse(line);
          } catch (err) {
            throw new Error(`Invalid JSON in ${abs} on line ${lineNum}: ${err.message}`);
          }
        }

        await writeLine(line);
      }
    } finally {
      rl.close();
    }
  }

  async function main() {
    const args = parseArgs(process.argv);

    if (args.help || args.files.length === 0) {
      usage();
      process.exit(args.help ? 0 : 2);
    }

    for (const file of args.files) {
      await mergeFile(file, { validateJson: args.validateJson });
    }
  }

  main().catch((err) => {
    console.error("ERROR:", err && err.stack ? err.stack : err);
    process.exit(1);
  });
---
