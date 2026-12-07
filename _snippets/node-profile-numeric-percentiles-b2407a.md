---
title: "Estimate numeric percentiles from CSV or JSONL while streaming in Node.js using bounded-memory reservoir sampling, with nested JSON paths and no dependencies."
description: "Self-contained Node Profile Numeric Percentiles code snippet synced from GitHub Gist."
language: "JavaScript"
rouge_lang: "javascript"
category: "GitHub Gist"
filename: "node-profile-numeric-percentiles.js"
tags: ["javascript"]
gist_id: "b2407a41cf71588c038faebed321fa0e"
gist_url: "https://gist.github.com/brandonhimpfen/b2407a41cf71588c038faebed321fa0e"
updated: 2026-07-12
synced_from_gist: true
code: |2
  #!/usr/bin/env node
  /**
   * Profile approximate numeric percentiles from CSV or JSONL while streaming.
   *
   * Uses reservoir sampling to keep a bounded, approximately uniform sample
   * from each selected numeric column.
   *
   * Reported percentiles:
   * - p01
   * - p05
   * - p25
   * - p50 (median)
   * - p75
   * - p95
   * - p99
   *
   * Usage:
   *   node node-profile-numeric-percentiles.js data.csv \
   *     --format=csv \
   *     --columns=age,score,revenue
   *
   *   cat data.jsonl | node node-profile-numeric-percentiles.js \
   *     --format=jsonl \
   *     --columns=age,metrics.score \
   *     --sample-size=10000
   *
   * Options:
   *   --format=csv|jsonl   Input format (default: jsonl)
   *   --columns=a,b,c      Numeric columns to profile
   *   --sample-size=N      Maximum sampled values per column (default: 10000)
   *   --percentiles=1,5,50,95,99
   *   --delimiter=,        CSV delimiter (default: comma)
   *
   * Notes:
   * - JSONL mode supports nested paths such as metrics.score.
   * - Memory use is approximately:
   *     selected columns × sample size × one JavaScript number
   * - Percentiles are approximate unless the number of valid values is less
   *   than or equal to the sample size.
   * - CSV records containing embedded newlines inside quoted fields are not
   *   supported by this line-oriented parser.
   * - No dependencies.
   */

  const fs = require("fs");
  const readline = require("readline");

  function usage() {
    console.error(`Usage:
    node node-profile-numeric-percentiles.js <input.csv> \\
      --format=csv \\
      --columns=age,score,revenue

    cat input.jsonl | node node-profile-numeric-percentiles.js \\
      --format=jsonl \\
      --columns=age,metrics.score \\
      --sample-size=10000

  Options:
    --format=csv|jsonl       Input format (default: jsonl)
    --columns=a,b,c          Numeric columns to profile
    --sample-size=N          Sample size per column (default: 10000)
    --percentiles=1,5,25,50,75,95,99
    --delimiter=,            CSV delimiter (default: ,)
  `);
  }

  function parseArgs(argv) {
    const args = {
      file: null,
      format: "jsonl",
      columns: null,
      sampleSize: 10000,
      percentiles: [1, 5, 25, 50, 75, 95, 99],
      delimiter: ",",
      help: false,
    };

    for (const arg of argv.slice(2)) {
      if (!args.file && !arg.startsWith("--")) {
        args.file = arg;
        continue;
      }

      if (arg.startsWith("--format=")) {
        args.format = arg.slice("--format=".length).toLowerCase();
        continue;
      }

      if (arg.startsWith("--columns=")) {
        args.columns = arg
          .slice("--columns=".length)
          .split(",")
          .map((column) => column.trim())
          .filter(Boolean);
        continue;
      }

      if (arg.startsWith("--sample-size=")) {
        args.sampleSize = Number(arg.slice("--sample-size=".length));
        continue;
      }

      if (arg.startsWith("--percentiles=")) {
        args.percentiles = arg
          .slice("--percentiles=".length)
          .split(",")
          .map(Number);
        continue;
      }

      if (arg.startsWith("--delimiter=")) {
        args.delimiter = decodeDelimiter(
          arg.slice("--delimiter=".length)
        );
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

  function decodeDelimiter(value) {
    const aliases = {
      "\\t": "\t",
      tab: "\t",
      comma: ",",
      pipe: "|",
      semicolon: ";",
    };

    return aliases[value.toLowerCase()] ?? value;
  }

  /**
   * Parse one CSV-like line.
   *
   * Supports:
   * - Quoted fields
   * - Delimiters inside quoted fields
   * - Escaped quotes represented as ""
   */
  function parseDelimitedLine(line, delimiter = ",") {
    const fields = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i += 1) {
      const char = line[i];

      if (inQuotes) {
        if (char === '"') {
          if (line[i + 1] === '"') {
            current += '"';
            i += 1;
          } else {
            inQuotes = false;
          }
        } else {
          current += char;
        }

        continue;
      }

      if (char === '"') {
        inQuotes = true;
        continue;
      }

      if (line.startsWith(delimiter, i)) {
        fields.push(current);
        current = "";
        i += delimiter.length - 1;
        continue;
      }

      current += char;
    }

    if (inQuotes) {
      throw new Error("Unclosed quoted field");
    }

    fields.push(current);
    return fields;
  }

  function getByPath(object, keyPath) {
    let current = object;

    for (const part of keyPath.split(".")) {
      if (
        current === null ||
        typeof current !== "object" ||
        !Object.prototype.hasOwnProperty.call(current, part)
      ) {
        return {
          exists: false,
          value: undefined,
        };
      }

      current = current[part];
    }

    return {
      exists: true,
      value: current,
    };
  }

  function parseNumber(value, exists) {
    if (!exists) {
      return { type: "missing" };
    }

    if (
      value === null ||
      value === undefined ||
      (typeof value === "string" && value.trim() === "")
    ) {
      return { type: "empty" };
    }

    if (typeof value === "boolean") {
      return { type: "invalid" };
    }

    const number =
      typeof value === "number"
        ? value
        : Number(String(value).trim());

    if (!Number.isFinite(number)) {
      return { type: "invalid" };
    }

    return {
      type: "valid",
      value: number,
    };
  }

  function createColumnState(sampleSize) {
    return {
      sampleSize,
      sample: [],
      total: 0,
      valid: 0,
      missing: 0,
      empty: 0,
      invalid: 0,
      min: null,
      max: null,
    };
  }

  function createStates(columns, sampleSize) {
    return Object.fromEntries(
      columns.map((column) => [
        column,
        createColumnState(sampleSize),
      ])
    );
  }

  /**
   * Add a value using Algorithm R reservoir sampling.
   *
   * Every valid value seen so far has an equal probability of appearing
   * in the final sample.
   */
  function addToReservoir(state, value) {
    state.valid += 1;

    if (state.sample.length < state.sampleSize) {
      state.sample.push(value);
      return;
    }

    const replacementIndex = Math.floor(Math.random() * state.valid);

    if (replacementIndex < state.sampleSize) {
      state.sample[replacementIndex] = value;
    }
  }

  function updateState(state, rawValue, exists) {
    state.total += 1;

    const result = parseNumber(rawValue, exists);

    if (result.type !== "valid") {
      state[result.type] += 1;
      return;
    }

    const value = result.value;

    if (state.min === null || value < state.min) {
      state.min = value;
    }

    if (state.max === null || value > state.max) {
      state.max = value;
    }

    addToReservoir(state, value);
  }

  /**
   * Calculate a percentile using linear interpolation between adjacent ranks.
   *
   * percentile must be between 0 and 100.
   */
  function percentile(sortedValues, percentileValue) {
    if (sortedValues.length === 0) {
      return null;
    }

    if (sortedValues.length === 1) {
      return sortedValues[0];
    }

    const rank =
      (percentileValue / 100) * (sortedValues.length - 1);

    const lowerIndex = Math.floor(rank);
    const upperIndex = Math.ceil(rank);

    if (lowerIndex === upperIndex) {
      return sortedValues[lowerIndex];
    }

    const weight = rank - lowerIndex;

    return (
      sortedValues[lowerIndex] * (1 - weight) +
      sortedValues[upperIndex] * weight
    );
  }

  function formatPercentileKey(value) {
    const normalized = String(value).replace(".", "_");
    return `p${normalized.padStart(2, "0")}`;
  }

  function roundNumber(value, decimalPlaces = 6) {
    if (value === null || !Number.isFinite(value)) {
      return value;
    }

    return Number(value.toFixed(decimalPlaces));
  }

  function buildReport(states, requestedPercentiles) {
    return Object.entries(states).map(([column, state]) => {
      const sortedSample = [...state.sample].sort(
        (a, b) => a - b
      );

      const percentileValues = {};

      for (const requested of requestedPercentiles) {
        percentileValues[formatPercentileKey(requested)] =
          roundNumber(percentile(sortedSample, requested));
      }

      return {
        column,
        total_rows: state.total,
        valid_numbers: state.valid,
        missing: state.missing,
        empty: state.empty,
        invalid: state.invalid,
        min: state.min,
        max: state.max,
        sample_size: state.sample.length,
        sample_limit: state.sampleSize,
        exact:
          state.valid <= state.sampleSize,
        ...percentileValues,
      };
    });
  }

  async function runCSV(input, args) {
    const reader = readline.createInterface({
      input,
      crlfDelay: Infinity,
    });

    const states = createStates(
      args.columns,
      args.sampleSize
    );

    let headers = null;
    let columnIndexes = null;
    let lineNumber = 0;

    for await (const line of reader) {
      lineNumber += 1;

      if (!line.trim()) {
        continue;
      }

      let fields;

      try {
        fields = parseDelimitedLine(
          line,
          args.delimiter
        );
      } catch (error) {
        throw new Error(
          `Invalid CSV record on line ${lineNumber}: ${error.message}`
        );
      }

      if (headers === null) {
        headers = fields.map((header) => header.trim());

        const duplicates = headers.filter(
          (header, index) =>
            headers.indexOf(header) !== index
        );

        if (duplicates.length > 0) {
          throw new Error(
            `Duplicate CSV header(s): ${[
              ...new Set(duplicates),
            ].join(", ")}`
          );
        }

        columnIndexes = Object.fromEntries(
          args.columns.map((column) => [
            column,
            headers.indexOf(column),
          ])
        );

        continue;
      }

      for (const column of args.columns) {
        const index = columnIndexes[column];
        const exists =
          index !== -1 && index < fields.length;

        updateState(
          states[column],
          exists ? fields[index] : undefined,
          exists
        );
      }
    }

    if (headers === null) {
      throw new Error("No CSV header row found");
    }

    return states;
  }

  async function runJSONL(input, args) {
    const reader = readline.createInterface({
      input,
      crlfDelay: Infinity,
    });

    const states = createStates(
      args.columns,
      args.sampleSize
    );

    let lineNumber = 0;

    for await (const line of reader) {
      lineNumber += 1;

      if (!line.trim()) {
        continue;
      }

      let record;

      try {
        record = JSON.parse(line);
      } catch (error) {
        throw new Error(
          `Invalid JSON on line ${lineNumber}: ${error.message}`
        );
      }

      if (
        record === null ||
        typeof record !== "object" ||
        Array.isArray(record)
      ) {
        throw new Error(
          `Invalid JSONL record on line ${lineNumber}: expected an object`
        );
      }

      for (const column of args.columns) {
        const result = getByPath(record, column);

        updateState(
          states[column],
          result.value,
          result.exists
        );
      }
    }

    return states;
  }

  function validateArgs(args) {
    if (!["csv", "jsonl"].includes(args.format)) {
      throw new Error(
        "--format must be csv or jsonl"
      );
    }

    if (!args.columns || args.columns.length === 0) {
      throw new Error(
        "--columns must contain at least one column"
      );
    }

    if (
      !Number.isInteger(args.sampleSize) ||
      args.sampleSize <= 0
    ) {
      throw new Error(
        "--sample-size must be a positive integer"
      );
    }

    if (!args.delimiter) {
      throw new Error(
        "--delimiter cannot be empty"
      );
    }

    if (
      !Array.isArray(args.percentiles) ||
      args.percentiles.length === 0 ||
      args.percentiles.some(
        (value) =>
          !Number.isFinite(value) ||
          value < 0 ||
          value > 100
      )
    ) {
      throw new Error(
        "--percentiles must contain numbers between 0 and 100"
      );
    }

    args.percentiles = [
      ...new Set(args.percentiles),
    ].sort((a, b) => a - b);
  }

  async function main() {
    const args = parseArgs(process.argv);

    if (args.help) {
      usage();
      process.exit(0);
    }

    validateArgs(args);

    const input = args.file
      ? fs.createReadStream(args.file, {
          encoding: "utf8",
        })
      : process.stdin;

    const states =
      args.format === "csv"
        ? await runCSV(input, args)
        : await runJSONL(input, args);

    const report = buildReport(
      states,
      args.percentiles
    );

    console.log(JSON.stringify(report, null, 2));
  }

  main().catch((error) => {
    console.error(
      "ERROR:",
      error && error.stack
        ? error.stack
        : error
    );

    process.exit(1);
  });
---
