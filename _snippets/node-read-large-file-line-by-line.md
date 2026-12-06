---
title: "Node: Read a Large File Line-by-Line"
slug: node-read-large-file-line-by-line
filename: read-lines.mjs
language: JavaScript
lang_badge: js
category: Node.js
difficulty: Beginner
lines: 18
runtime: "Node >= 18"
tags: ["node", "streams", "files", "async-iterator"]
description: "Read a multi-gigabyte text file safely using Node.js streams and async iteration without loading the entire file into memory."
gist_url: https://gist.github.com/brandonhimpfen/node-read-large-file-line-by-line
featured: true
code: |
  import fs from 'node:fs';
  import readline from 'node:readline';
  
  export async function processFileLines(filePath, onLine) {
    const fileStream = fs.createReadStream(filePath, { encoding: 'utf8' });
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity,
    });
  
    let lineNumber = 0;
    for await (const line of rl) {
      lineNumber += 1;
      await onLine(line, lineNumber);
    }
    return lineNumber;
  }
---

`crlfDelay: Infinity` ensures Windows (`\r\n`) and Unix (`\n`) line endings are handled uniformly. Because `for await...of` awaits `onLine`, backpressure propagates naturally down to the underlying `ReadStream` so memory stays flat regardless of file size.
