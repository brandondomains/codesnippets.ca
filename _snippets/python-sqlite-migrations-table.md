---
title: "Python: SQLite Migrations Table"
slug: python-sqlite-migrations-table
filename: migrate_sqlite.py
language: Python
lang_badge: py
category: Databases
difficulty: Intermediate
lines: 25
runtime: "Python >= 3.10"
tags: ["sqlite", "migrations", "stdlib", "transactions"]
description: "A zero-dependency pattern for tracking and applying ordered SQLite schema migrations inside transactions."
gist_url: https://gist.github.com/brandonhimpfen/python-sqlite-migrations-table
featured: true
code: |
  import sqlite3
  from pathlib import Path
  
  def apply_migrations(db_path: str, migrations_dir: Path) -> list[str]:
      applied_now: list[str] = []
      with sqlite3.connect(db_path) as conn:
          conn.execute(
              "CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TEXT DEFAULT CURRENT_TIMESTAMP)"
          )
          done = {row[0] for row in conn.execute("SELECT name FROM _migrations")}
  
          for sql_file in sorted(migrations_dir.glob("*.sql")):
              if sql_file.name in done:
                  continue
              conn.executescript(sql_file.read_text(encoding="utf-8"))
              conn.execute("INSERT INTO _migrations (name) VALUES (?)", (sql_file.name,))
              applied_now.append(sql_file.name)
      return applied_now
---

Prefix migration files with zero-padded numbers such as `001_init.sql` and `002_add_indexes.sql` so `sorted()` applies them deterministically across all environments.
