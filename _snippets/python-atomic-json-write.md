---
title: "Python: Atomic JSON Write"
slug: python-atomic-json-write
filename: atomic_json.py
language: Python
lang_badge: py
category: Files
difficulty: Beginner
lines: 18
runtime: "Python >= 3.10"
tags: ["python", "json", "files", "os-replace"]
description: "Write JSON safely by flushing to a temporary file in the same directory and replacing the destination atomically."
gist_url: https://gist.github.com/brandonhimpfen/python-atomic-json-write
featured: false
code: |
  import json
  import os
  import tempfile
  from pathlib import Path
  
  def write_json_atomic(target: Path, payload: dict) -> None:
      target.parent.mkdir(parents=True, exist_ok=True)
      fd, tmp_path = tempfile.mkstemp(dir=target.parent, prefix=".tmp_", suffix=".json")
      try:
          with os.fdopen(fd, "w", encoding="utf-8") as fh:
              json.dump(payload, fh, indent=2, ensure_ascii=False)
              fh.write("\n")
              fh.flush()
              os.fsync(fh.fileno())
          os.replace(tmp_path, target)
      except BaseException:
          if os.path.exists(tmp_path):
              os.unlink(tmp_path)
          raise
---

Creating the temp file in `target.parent` guarantees both files reside on the same filesystem mount, which is required for `os.replace()` to execute as an atomic rename syscall rather than a cross-device copy.
