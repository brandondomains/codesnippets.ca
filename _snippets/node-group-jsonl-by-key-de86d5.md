---
title: "Group JSONL/NDJSON records by key into separate output files while streaming in Node.js, with nested key support and backpressure handling (no deps)."
description: "Self-contained Node Group Jsonl By Key code snippet synced from GitHub Gist."
language: "JavaScript"
rouge_lang: "javascript"
category: "GitHub Gist"
filename: "node-group-jsonl-by-key.js"
tags: ["javascript"]
gist_id: "de86d5d407b1480382f2aa9a1c158b8b"
gist_url: "https://gist.github.com/brandonhimpfen/de86d5d407b1480382f2aa9a1c158b8b"
updated: 2026-05-24
synced_from_gist: true
code: |2
  #!/usr/bin/env node
  /**
   * Group JSONL (NDJSON) records by key into separate output files while streaming.
   *
   * Features:
   * - Reads JSONL from stdin
   * - Groups records by a chosen key
   * - Supports nested keys like: user.country
   * - Writes one JSONL file per key value
   * - Handles file stream backpressure
   * - No dependencies
   *
   * Usage:
   *   cat input.jsonl | node node-group-jsonl-by-key.js --key=country --out=groups
   *   cat input.jsonl | node node-group-jsonl-by-key.js --key=user.country --out=groups
   *
   * Output:
   *   groups/canada.jsonl
   *   groups/france.jsonl
   *   groups/unknown.jsonl
   */

  const fs = require("fs");
  const path = require("path");
  const readline = require("readline");
  const { once } = require("events");

  function usage() {
    console.error(`Usage: node node-group-jsonl-by-key.js --key=<field> --out=<dir>

  Examples:
    cat input.jsonl | node node-group-jsonl-by-key.js --key=country --out=groups
    cat input.jsonl | node node-group-jsonl-by-key.js --key=user.country --out=groups
  `);
  }

  function parseArgs(argv) {
    const args = {
      key: null,
      outDir: null,
      help: false,
    };

    for (const arg of argv.slice(2)) {
      if (arg.startsWith("--key=")) {
        args.key = arg.split("=", 2)[1];
        continue;
      }

      if (arg.startsWith("--out=")) {
        args.outDir = arg.split("=", 2)[1];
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

  function slugify(value) {
    const s = value == null || value === "" ? "unknown" : String(value);

    return s
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 120) || "unknown";
  }

  async function safeWrite(stream, data) {
    if (!stream.write(data)) {
      await once(stream, "drain");
    }
  }

  async function closeStream(stream) {
    await new Promise((resolve, reject) => {
      stream.end(resolve);
      stream.on("error", reject);
    });
  }

  async function main() {
    const args = parseArgs(process.argv);

    if (args.help || !args.key || !args.outDir) {
      usage();
      process.exit(args.help ? 0 : 2);
    }

    const outDir = path.resolve(args.outDir);
    await fs.promises.mkdir(outDir, { recursive: true });

    const streams = new Map();
    const counts = new Map();

    function getStream(groupValue) {
      const slug = slugify(groupValue);

      if (!streams.has(slug)) {
        const filePath = path.join(outDir, `${slug}.jsonl`);
        const stream = fs.createWriteStream(filePath, {
          encoding: "utf8",
          flags: "a",
        });

        streams.set(slug, stream);
        counts.set(slug, 0);
      }

      return {
        slug,
        stream: streams.get(slug),
      };
    }

    const rl = readline.createInterface({
      input: process.stdin,
      crlfDelay: Infinity,
    });

    let lineNum = 0;
    let total = 0;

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

        const groupValue = getByPath(record, args.key);
        const { slug, stream } = getStream(groupValue);

        await safeWrite(stream, JSON.stringify(record) + "\n");

        counts.set(slug, counts.get(slug) + 1);
        total += 1;
      }
    } finally {
      rl.close();

      for (const stream of streams.values()) {
        await closeStream(stream);
      }
    }

    console.error(`Done. Wrote ${total} records into ${streams.size} file(s).`);

    for (const [slug, count] of counts.entries()) {
      console.error(`${slug}: ${count}`);
    }
  }

  main().catch((err) => {
    console.error("ERROR:", err && err.stack ? err.stack : err);
    process.exit(1);
  });
---
