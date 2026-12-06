---
title: "SQL: Keyset Pagination Pattern"
slug: sql-keyset-pagination-pattern
filename: keyset_pagination.sql
language: SQL
lang_badge: sql
category: Databases
difficulty: Intermediate
lines: 18
runtime: "PostgreSQL / SQLite"
tags: ["sql", "pagination", "indexing", "performance"]
description: "Use tuple comparison keyset pagination instead of OFFSET for constant-time cursor browsing on large tables."
gist_url: https://gist.github.com/brandonhimpfen/sql-keyset-pagination-pattern
featured: false
code: |
  -- Requires composite index:
  -- CREATE INDEX idx_events_created_id ON events (created_at DESC, id DESC);
  
  SELECT
    id,
    created_at,
    event_type,
    payload
  FROM events
  WHERE (created_at, id) < (:last_created_at, :last_id)
  ORDER BY created_at DESC, id DESC
  LIMIT 50;
---

Including a unique tie-breaker column (`id`) alongside `created_at` prevents rows with identical timestamps from being skipped or duplicated between page fetches.
