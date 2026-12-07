---
title: "Deterministic SHA-256 Directory Manifest"
description: "Walk a directory tree in sorted order and emit a reproducible SHA-256 checksum manifest suitable for release verification and artifact auditing."
language: "Python"
rouge_lang: "python"
runtime: "Python 3.11+"
category: "Security & Integrity"
filename: "dir_manifest.py"
tags: [sha256, checksum, security, stdlib]
gist_url: "https://gist.github.com/brandonhimpfen"
updated: 2026-11-26
code: |
  import hashlib
  from pathlib import Path


  def hash_file(path: Path, chunk_size: int = 1024 * 1024) -> str:
      digest = hashlib.sha256()
      with path.open("rb") as f:
          while chunk := f.read(chunk_size):
              digest.update(chunk)
      return digest.hexdigest()


  def build_manifest(root: str | Path, ignore_hidden: bool = True) -> dict[str, str]:
      base = Path(root).resolve()
      manifest: dict[str, str] = {}
      for item in sorted(base.rglob("*")):
          if not item.is_file():
              continue
          rel = item.relative_to(base)
          if ignore_hidden and any(part.startswith(".") for part in rel.parts):
              continue
          manifest[rel.as_posix()] = hash_file(item)
      return manifest
---

### Usage Notes

Paths are normalized with `.as_posix()` so manifests generated on Windows, macOS, and Linux produce identical keys.
