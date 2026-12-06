---
title: "Rust: Read Lines with BufReader"
slug: rust-read-lines-bufreader
filename: read_lines.rs
language: Rust
lang_badge: rs
category: Files
difficulty: Beginner
lines: 18
runtime: "Rust 2021+"
tags: ["rust", "io", "bufreader", "files"]
description: "Stream a UTF-8 file line-by-line in Rust with `BufReader` and zero extra crate dependencies."
gist_url: https://gist.github.com/brandonhimpfen/rust-read-lines-bufreader
featured: false
code: |
  use std::fs::File;
  use std::io::{self, BufRead, BufReader};
  use std::path::Path;
  
  pub fn count_matching_lines(path: &Path, needle: &str) -> io::Result<usize> {
      let file = File::open(path)?;
      let reader = BufReader::new(file);
      let mut matches = 0;
  
      for line in reader.lines() {
          if line?.contains(needle) {
              matches += 1;
          }
      }
      Ok(matches)
  }
---

`BufReader` defaults to an 8 KB internal buffer, amortizing syscall overhead while keeping peak memory usage constant across multi-gigabyte log files.
