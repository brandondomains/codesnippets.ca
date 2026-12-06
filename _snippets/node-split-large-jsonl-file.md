---
title: "Node: Split a Large JSONL File"
slug: node-split-large-jsonl-file
filename: split-jsonl.mjs
language: JavaScript
lang_badge: js
category: Data Processing
difficulty: Intermediate
lines: 27
runtime: "Node >= 18"
tags: ["jsonl", "files", "chunks", "batching"]
description: "Split a large JSONL file into numbered shard files by fixed line count without buffering records in RAM."
gist_url: https://gist.github.com/brandonhimpfen/node-split-large-jsonl-file
featured: false
code: |
  import fs from 'node:fs';
  import readline from 'node:readline';
  
  export async function splitJsonl(inputPath, prefix, linesPerChunk = 10000) {
    const rl = readline.createInterface({
      input: fs.createReadStream(inputPath, 'utf8'),
      crlfDelay: Infinity,
    });
  
    let part = 0;
    let count = 0;
    let out = null;
  
    for await (const line of rl) {
      if (!line.trim()) continue;
      if (count % linesPerChunk === 0) {
        if (out) out.end();
        part += 1;
        out = fs.createWriteStream(`${prefix}-${String(part).padStart(4, '0')}.jsonl`);
      }
      out.write(line + '\n');
      count += 1;
    }
    if (out) out.end();
    return part;
  }
---

Zero-padding shard filenames (`0001`, `0002`) ensures lexicographical shell globs (`shard-*.jsonl`) process chunks in exact chronological order.
