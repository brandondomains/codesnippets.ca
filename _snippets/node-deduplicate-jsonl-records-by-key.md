---
title: "Node: Deduplicate JSONL Records by Key"
slug: node-deduplicate-jsonl-records-by-key
filename: dedupe-jsonl.mjs
language: JavaScript
lang_badge: js
category: Data Processing
difficulty: Intermediate
lines: 23
runtime: "Node >= 18"
tags: ["jsonl", "dedupe", "streams", "set"]
description: "Remove duplicate JSONL records using a selected key while streaming records from input to output."
gist_url: https://gist.github.com/brandonhimpfen/node-deduplicate-jsonl-records-by-key
featured: false
code: |
  import fs from 'node:fs';
  import readline from 'node:readline';
  
  export async function dedupeJsonl(inputPath, outputPath, keyField) {
    const seen = new Set();
    const rl = readline.createInterface({
      input: fs.createReadStream(inputPath, 'utf8'),
      crlfDelay: Infinity,
    });
    const out = fs.createWriteStream(outputPath, 'utf8');
  
    for await (const line of rl) {
      if (!line.trim()) continue;
      const record = JSON.parse(line);
      const key = record[keyField];
      if (key === undefined || seen.has(key)) continue;
      seen.add(key);
      out.write(line + '\n');
    }
    out.end();
  }
---

Preserves the original raw JSON string on write (`out.write(line + '\n')`) so key ordering and floating-point formatting remain untouched. Only the unique keys are held in the `Set`.
