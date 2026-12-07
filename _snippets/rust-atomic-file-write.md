---
title: "Atomic File Write via Tempfile & Rename"
description: "Write configuration or state files safely in Rust by flushing to a sibling temporary file and atomically renaming into place."
language: "Rust"
rouge_lang: "rust"
runtime: "Rust 1.80+ (std)"
category: "Filesystem"
filename: "atomic_write.rs"
tags: [filesystem, atomic, io, std]
gist_url: "https://gist.github.com/brandonhimpfen"
updated: 2026-11-29
code: |
  use std::fs::{self, File};
  use std::io::{self, Write};
  use std::path::{Path, PathBuf};
  use std::process;
  use std::time::{SystemTime, UNIX_EPOCH};

  pub fn atomic_write(target: &Path, bytes: &[u8]) -> io::Result<()> {
      let parent = target.parent().unwrap_or_else(|| Path::new("."));
      fs::create_dir_all(parent)?;

      let nonce = SystemTime::now()
          .duration_since(UNIX_EPOCH)
          .map(|d| d.as_nanos())
          .unwrap_or(0);

      let mut tmp_path = PathBuf::from(parent);
      tmp_path.push(format!(".tmp.{}.{}", process::id(), nonce));

      let write_result = (|| -> io::Result<()> {
          let mut file = File::create(&tmp_path)?;
          file.write_all(bytes)?;
          file.sync_all()?;
          Ok(())
      })();

      if let Err(err) = write_result {
          let _ = fs::remove_file(&tmp_path);
          return Err(err);
      }

      fs::rename(&tmp_path, target)
  }
---

### Usage Notes

Creating the temporary file inside `target.parent()` guarantees both paths reside on the same filesystem mount, which is required for `fs::rename` to execute atomically without `EXDEV`.
