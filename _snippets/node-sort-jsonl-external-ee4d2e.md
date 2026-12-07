---
title: "Sort large JSONL/NDJSON files by key in Node.js using external chunk sorting, temp files, and streaming merge (no deps)."
description: "Self-contained Node Sort Jsonl External code snippet synced from GitHub Gist."
language: "JavaScript"
rouge_lang: "javascript"
category: "GitHub Gist"
filename: "node-sort-jsonl-external.js"
tags: ["javascript"]
gist_id: "ee4d2eab4e6fc0c5e84955ae60452491"
gist_url: "https://gist.github.com/brandonhimpfen/ee4d2eab4e6fc0c5e84955ae60452491"
updated: 2026-05-24
synced_from_gist: true
code: |2
  #!/usr/bin/env node
  /**
   * External sort for large JSONL files by key.
   *
   * Usage:
   *   node node-sort-jsonl-external.js input.jsonl output.jsonl --key=id
   *   node node-sort-jsonl-external.js input.jsonl output.jsonl --key=user.created_at --chunk-lines=50000
   *
   * Notes:
   * - Splits input into sorted temp chunks.
   * - Merges chunks into final output.
   * - Keeps only one chunk + one line per temp file in memory.
   * - No dependencies.
   */

  const fs = require("fs");
  const os = require("os");
  const path = require("path");
  const readline = require("readline");

  function usage() {
    console.error(`Usage: node node-sort-jsonl-external.js <input.jsonl> <output.jsonl> --key=<field> [--chunk-lines=N]

  Examples:
    node node-sort-jsonl-external.js input.jsonl sorted.jsonl --key=id
    node node-sort-jsonl-external.js input.jsonl sorted.jsonl --key=user.created_at --chunk-lines=50000
  `);
  }

  function parseArgs(argv) {
    const args = {
      input: argv[2],
      output: argv[3],
      key: null,
      chunkLines: 100000,
    };

    for (const arg of argv.slice(4)) {
      if (arg.startsWith("--key=")) args.key = arg.split("=", 2)[1];
      else if (arg.startsWith("--chunk-lines=")) args.chunkLines = Number(arg.split("=", 2)[1]);
      else if (arg === "-h" || arg === "--help") args.help = true;
      else throw new Error(`Unknown argument: ${arg}`);
    }

    return args;
  }

  function getByPath(obj, keyPath) {
    let cur = obj;
    for (const part of keyPath.split(".")) {
      if (cur == null || typeof cur !== "object") return undefined;
      cur = cur[part];
    }
    return cur;
  }

  function compareValues(a, b) {
    if (a === b) return 0;
    if (a == null) return 1;
    if (b == null) return -1;
    return a < b ? -1 : 1;
  }

  function compareRecords(a, b, key) {
    return compareValues(getByPath(a, key), getByPath(b, key));
  }

  async function writeChunk(records, tempDir, chunkNum, key) {
    records.sort((a, b) => compareRecords(a, b, key));

    const file = path.join(tempDir, `chunk-${String(chunkNum).padStart(5, "0")}.jsonl`);
    const out = fs.createWriteStream(file, { encoding: "utf8" });

    for (const record of records) {
      out.write(JSON.stringify(record) + "\n");
    }

    await new Promise((resolve, reject) => {
      out.end(resolve);
      out.on("error", reject);
    });

    return file;
  }

  async function createSortedChunks(input, tempDir, key, chunkLines) {
    const chunks = [];
    const rl = readline.createInterface({
      input: fs.createReadStream(input, { encoding: "utf8" }),
      crlfDelay: Infinity,
    });

    let records = [];
    let chunkNum = 0;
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

      records.push(record);

      if (records.length >= chunkLines) {
        chunks.push(await writeChunk(records, tempDir, ++chunkNum, key));
        records = [];
      }
    }

    if (records.length > 0) {
      chunks.push(await writeChunk(records, tempDir, ++chunkNum, key));
    }

    return chunks;
  }

  async function openChunkReader(file) {
    const rl = readline.createInterface({
      input: fs.createReadStream(file, { encoding: "utf8" }),
      crlfDelay: Infinity,
    });

    const iterator = rl[Symbol.asyncIterator]();

    async function nextRecord() {
      const next = await iterator.next();
      if (next.done) return null;
      return JSON.parse(next.value);
    }

    return { file, rl, nextRecord };
  }

  async function mergeChunks(chunks, output, key) {
    const readers = [];
    const heads = [];

    for (const chunk of chunks) {
      const reader = await openChunkReader(chunk);
      const record = await reader.nextRecord();

      if (record) {
        readers.push(reader);
        heads.push({ readerIndex: readers.length - 1, record });
      } else {
        reader.rl.close();
      }
    }

    const out = fs.createWriteStream(output, { encoding: "utf8" });

    while (heads.length > 0) {
      heads.sort((a, b) => compareRecords(a.record, b.record, key));

      const smallest = heads.shift();
      out.write(JSON.stringify(smallest.record) + "\n");

      const reader = readers[smallest.readerIndex];
      const next = await reader.nextRecord();

      if (next) {
        heads.push({ readerIndex: smallest.readerIndex, record: next });
      } else {
        reader.rl.close();
      }
    }

    await new Promise((resolve, reject) => {
      out.end(resolve);
      out.on("error", reject);
    });
  }

  async function rmrf(dir) {
    await fs.promises.rm(dir, { recursive: true, force: true });
  }

  async function main() {
    const args = parseArgs(process.argv);

    if (args.help || !args.input || !args.output || !args.key) {
      usage();
      process.exit(args.help ? 0 : 2);
    }

    if (!Number.isInteger(args.chunkLines) || args.chunkLines <= 0) {
      throw new Error("--chunk-lines must be a positive integer");
    }

    const tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), "jsonl-sort-"));

    try {
      console.error("Creating sorted chunks...");
      const chunks = await createSortedChunks(args.input, tempDir, args.key, args.chunkLines);

      console.error(`Merging ${chunks.length} chunk(s)...`);
      await mergeChunks(chunks, args.output, args.key);

      console.error(`Done: ${path.resolve(args.output)}`);
    } finally {
      await rmrf(tempDir);
    }
  }

  main().catch((err) => {
    console.error("ERROR:", err && err.stack ? err.stack : err);
    process.exit(1);
  });
---
