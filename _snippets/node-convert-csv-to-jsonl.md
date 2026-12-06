---
title: "Node: Convert CSV to JSONL"
slug: node-convert-csv-to-jsonl
filename: csv-to-jsonl.mjs
language: JavaScript
lang_badge: js
category: Data Conversion
difficulty: Beginner
lines: 27
runtime: "Node >= 18"
tags: ["csv", "jsonl", "type-coercion", "etl"]
description: "Read a delimited file and output JSONL records with header mapping and basic numeric/boolean type coercion."
gist_url: https://gist.github.com/brandonhimpfen/node-convert-csv-to-jsonl
featured: false
code: |
  import fs from 'node:fs';
  import readline from 'node:readline';
  
  function coerce(val) {
    if (val === 'true') return true;
    if (val === 'false') return false;
    if (val !== '' && !Number.isNaN(Number(val))) return Number(val);
    return val;
  }
  
  export async function csvToJsonl(inputPath, outputPath) {
    const rl = readline.createInterface({
      input: fs.createReadStream(inputPath, 'utf8'),
      crlfDelay: Infinity,
    });
    const out = fs.createWriteStream(outputPath, 'utf8');
    let headers = null;
  
    for await (const line of rl) {
      if (!line.trim()) continue;
      const cols = line.split(',').map((c) => c.trim());
      if (!headers) { headers = cols; continue; }
      const obj = Object.fromEntries(headers.map((h, i) => [h, coerce(cols[i] ?? '')]));
      out.write(JSON.stringify(obj) + '\n');
    }
    out.end();
  }
---

Ideal for clean, unquoted tabular exports such as sensor logs or metrics dumps. If your source CSV contains embedded commas inside double-quoted fields, swap `line.split(',')` for a stateful RFC 4180 tokenizer.
