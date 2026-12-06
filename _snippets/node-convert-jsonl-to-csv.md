---
title: "Node: Convert JSONL to CSV"
slug: node-convert-jsonl-to-csv
filename: jsonl-to-csv.mjs
language: JavaScript
lang_badge: js
category: Data Conversion
difficulty: Beginner
lines: 24
runtime: "Node >= 18"
tags: ["jsonl", "csv", "export", "rfc4180"]
description: "Convert selected JSONL fields to CSV with RFC 4180 escaping for commas, double quotes, and embedded newlines."
gist_url: https://gist.github.com/brandonhimpfen/node-convert-jsonl-to-csv
featured: false
code: |
  import fs from 'node:fs';
  import readline from 'node:readline';
  
  function escapeCsv(value) {
    const str = value == null ? '' : String(value);
    return /[",\r\n]/.test(str) ? `"${str.replaceAll('"', '""')}"` : str;
  }
  
  export async function jsonlToCsv(inputPath, outputPath, fields) {
    const rl = readline.createInterface({
      input: fs.createReadStream(inputPath, 'utf8'),
      crlfDelay: Infinity,
    });
    const out = fs.createWriteStream(outputPath, 'utf8');
    out.write(fields.map(escapeCsv).join(',') + '\n');
  
    for await (const line of rl) {
      if (!line.trim()) continue;
      const row = JSON.parse(line);
      out.write(fields.map((key) => escapeCsv(row[key])).join(',') + '\n');
    }
    out.end();
  }
---

Passing an explicit `fields` array guarantees deterministic column ordering even when optional keys are omitted from individual JSONL objects.
