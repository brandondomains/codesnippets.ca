---
title: "Normalize CSV or JSONL field names to snake_case while streaming in Node.js, with no dependencies."
description: "Self-contained Node Normalize Fields Snake Case code snippet synced from GitHub Gist."
language: "JavaScript"
rouge_lang: "javascript"
category: "GitHub Gist"
filename: "node-normalize-fields-snake-case.js"
tags: ["javascript"]
gist_id: "650f445c608c26b7694784ae21d08248"
gist_url: "https://gist.github.com/brandonhimpfen/650f445c608c26b7694784ae21d08248"
updated: 2026-05-31
synced_from_gist: true
code: |2
  #!/usr/bin/env node
  /**
   * Normalize CSV or JSONL field names to snake_case while streaming.
   *
   * Usage:
   *   cat input.jsonl | node node-normalize-fields-snake-case.js --format=jsonl > output.jsonl
   *   node node-normalize-fields-snake-case.js input.csv --format=csv > output.csv
   *
   * Notes:
   * - JSONL mode normalizes object keys recursively.
   * - CSV mode normalizes only the header row.
   * - No dependencies.
   */

  const fs = require("fs");
  const readline = require("readline");
  const { once } = require("events");

  function parseArgs(argv) {
    const args = {
      file: null,
      format: "jsonl",
      delimiter: ",",
    };

    for (const arg of argv.slice(2)) {
      if (!args.file && !arg.startsWith("--")) args.file = arg;
      else if (arg.startsWith("--format=")) args.format = arg.slice("--format=".length);
      else if (arg.startsWith("--delimiter=")) args.delimiter = arg.slice("--delimiter=".length);
      else if (arg === "-h" || arg === "--help") args.help = true;
      else throw new Error(`Unknown argument: ${arg}`);
    }

    return args;
  }

  function usage() {
    console.error(`Usage:
    cat input.jsonl | node node-normalize-fields-snake-case.js --format=jsonl > output.jsonl
    node node-normalize-fields-snake-case.js input.csv --format=csv > output.csv

  Options:
    --format=jsonl|csv   Input format (default: jsonl)
    --delimiter=,        CSV delimiter (default: ,)
  `);
  }

  function toSnakeCase(input) {
    return String(input)
      .trim()
      .replace(/['"]/g, "")
      .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
      .replace(/[^a-zA-Z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .replace(/_+/g, "_")
      .toLowerCase();
  }

  function normalizeKeys(value) {
    if (Array.isArray(value)) {
      return value.map(normalizeKeys);
    }

    if (value && typeof value === "object") {
      const out = {};

      for (const [key, child] of Object.entries(value)) {
        out[toSnakeCase(key)] = normalizeKeys(child);
      }

      return out;
    }

    return value;
  }

  function parseCSVLine(line, delimiter = ",") {
    const out = [];
    let cur = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const ch = line[i];

      if (inQuotes) {
        if (ch === '"') {
          if (line[i + 1] === '"') {
            cur += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          cur += ch;
        }
        continue;
      }

      if (ch === '"') {
        inQuotes = true;
      } else if (ch === delimiter) {
        out.push(cur);
        cur = "";
      } else {
        cur += ch;
      }
    }

    out.push(cur);
    return out;
  }

  function csvEscape(value) {
    const s = value == null ? "" : String(value);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  async function writeLine(line) {
    if (!process.stdout.write(line + "\n")) {
      await once(process.stdout, "drain");
    }
  }

  async function runJSONL(input) {
    const rl = readline.createInterface({
      input,
      crlfDelay: Infinity,
    });

    let lineNum = 0;

    for await (const line of rl) {
      lineNum += 1;
      if (!line.trim()) continue;

      let record;
      try {
        record = JSON.parse(line);
      } catch (err) {
        throw new Error(`Invalid JSON on line ${lineNum}: ${err.message}`);
      }

      await writeLine(JSON.stringify(normalizeKeys(record)));
    }
  }

  async function runCSV(input, delimiter) {
    const rl = readline.createInterface({
      input,
      crlfDelay: Infinity,
    });

    let lineNum = 0;

    for await (const line of rl) {
      lineNum += 1;

      if (lineNum === 1) {
        const headers = parseCSVLine(line, delimiter).map(toSnakeCase);
        await writeLine(headers.map(csvEscape).join(delimiter));
        continue;
      }

      await writeLine(line);
    }
  }

  async function main() {
    const args = parseArgs(process.argv);

    if (args.help || !["jsonl", "csv"].includes(args.format)) {
      usage();
      process.exit(args.help ? 0 : 2);
    }

    const input = args.file
      ? fs.createReadStream(args.file, { encoding: "utf8" })
      : process.stdin;

    if (args.format === "csv") {
      await runCSV(input, args.delimiter);
    } else {
      await runJSONL(input);
    }
  }

  main().catch((err) => {
    console.error("ERROR:", err && err.stack ? err.stack : err);
    process.exit(1);
  });
---
