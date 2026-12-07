---
title: "Validate JSONL/NDJSON records while streaming in Node.js using a small no-deps schema shape checker."
description: "Self-contained Node Validate Jsonl Shape code snippet synced from GitHub Gist."
language: "JavaScript"
rouge_lang: "javascript"
category: "GitHub Gist"
filename: "node-validate-jsonl-shape.js"
tags: ["javascript"]
gist_id: "18282415acbaae040ce563ff5c8c3d05"
gist_url: "https://gist.github.com/brandonhimpfen/18282415acbaae040ce563ff5c8c3d05"
updated: 2026-05-24
synced_from_gist: true
code: |2
  #!/usr/bin/env node
  /**
   * Validate JSONL (NDJSON) schema shape while streaming.
   *
   * Features:
   * - Reads JSONL from stdin
   * - Validates each JSON object against a simple schema shape
   * - Supports required fields, nested objects, arrays, and basic types
   * - Reports line-level errors to stderr
   * - Exits non-zero if any record is invalid
   * - No dependencies
   *
   * Usage:
   *   cat input.jsonl | node node-validate-jsonl-shape.js
   */

  const readline = require("readline");

  const schema = {
    id: "number",
    name: "string",
    active: "boolean",
    user: {
      email: "string",
      country: "string",
    },
    tags: ["string"],
  };

  function typeOf(value) {
    if (Array.isArray(value)) return "array";
    if (value === null) return "null";
    return typeof value;
  }

  function validate(value, shape, path = "$") {
    const errors = [];

    if (typeof shape === "string") {
      if (typeOf(value) !== shape) {
        errors.push(`${path}: expected ${shape}, got ${typeOf(value)}`);
      }
      return errors;
    }

    if (Array.isArray(shape)) {
      if (!Array.isArray(value)) {
        errors.push(`${path}: expected array, got ${typeOf(value)}`);
        return errors;
      }

      const itemShape = shape[0];
      value.forEach((item, i) => {
        errors.push(...validate(item, itemShape, `${path}[${i}]`));
      });

      return errors;
    }

    if (typeof shape === "object" && shape !== null) {
      if (typeOf(value) !== "object") {
        errors.push(`${path}: expected object, got ${typeOf(value)}`);
        return errors;
      }

      for (const [key, childShape] of Object.entries(shape)) {
        if (!(key in value)) {
          errors.push(`${path}.${key}: missing required field`);
          continue;
        }

        errors.push(...validate(value[key], childShape, `${path}.${key}`));
      }

      return errors;
    }

    errors.push(`${path}: invalid schema shape`);
    return errors;
  }

  async function main() {
    const rl = readline.createInterface({
      input: process.stdin,
      crlfDelay: Infinity,
    });

    let lineNum = 0;
    let valid = 0;
    let invalid = 0;

    for await (const line of rl) {
      lineNum += 1;

      if (!line.trim()) {
        continue;
      }

      let record;
      try {
        record = JSON.parse(line);
      } catch (err) {
        invalid += 1;
        console.error(`Line ${lineNum}: invalid JSON: ${err.message}`);
        continue;
      }

      const errors = validate(record, schema);

      if (errors.length > 0) {
        invalid += 1;
        console.error(`Line ${lineNum}: invalid record`);
        for (const err of errors) {
          console.error(`  - ${err}`);
        }
        continue;
      }

      valid += 1;
    }

    console.error(`Done. Valid: ${valid}. Invalid: ${invalid}.`);

    if (invalid > 0) {
      process.exit(1);
    }
  }

  main().catch((err) => {
    console.error("ERROR:", err && err.stack ? err.stack : err);
    process.exit(1);
  });
---
