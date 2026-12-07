---
title: "Read a file line-by-line in Go using bufio.Scanner (with basic error handling and flags for long lines)."
description: "Self-contained Go Read File Line By Line code snippet synced from GitHub Gist."
language: "Go"
rouge_lang: "go"
category: "GitHub Gist"
filename: "go-read-file-line-by-line.go"
tags: ["go"]
gist_id: "245f323a55b75c7e173f713add919cac"
gist_url: "https://gist.github.com/brandonhimpfen/245f323a55b75c7e173f713add919cac"
updated: 2026-05-13
synced_from_gist: true
code: |2
  package main

  import (
      "bufio"
      "fmt"
      "log"
      "os"
  )

  // Read a file line-by-line using bufio.Scanner.
  // Notes:
  // - Scanner has a default token limit (64K). If you may have long lines,
  //   increase the buffer size (shown below).
  func main() {
      if len(os.Args) < 2 {
          log.Fatalf("usage: %s <path-to-file>", os.Args[0])
      }

      path := os.Args[1]

      f, err := os.Open(path)
      if err != nil {
          log.Fatalf("open file: %v", err)
      }
      defer f.Close()

      scanner := bufio.NewScanner(f)

      // Increase the scanner buffer in case lines are longer than 64K.
      // Adjust maxCapacity to your expected maximum line length.
      const maxCapacity = 1024 * 1024 // 1MB
      buf := make([]byte, 64*1024)    // initial buffer size
      scanner.Buffer(buf, maxCapacity)

      lineNum := 0
      for scanner.Scan() {
          lineNum++
          line := scanner.Text()

          // Do something with the line
          fmt.Printf("%d: %s\n", lineNum, line)
      }

      if err := scanner.Err(); err != nil {
          log.Fatalf("scan error: %v", err)
      }
  }
---
