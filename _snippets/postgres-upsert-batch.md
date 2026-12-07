---
title: "Idempotent Batch Upsert with Change Detection"
description: "PostgreSQL ON CONFLICT upsert pattern using IS DISTINCT FROM so unchanged rows are not rewritten, avoiding unnecessary WAL bloat and trigger fires."
language: "SQL"
rouge_lang: "sql"
runtime: "PostgreSQL 14+"
category: "Databases"
filename: "upsert_items.sql"
tags: [postgres, upsert, performance, sql]
gist_url: "https://gist.github.com/brandonhimpfen"
updated: 2026-11-18
code: |
  INSERT INTO catalog_items (external_id, title, price_cents, updated_at)
  VALUES
    ('sku-101', 'Telemetry Sensor Kit', 14900, NOW()),
    ('sku-102', 'CAN Bus Adapter', 4200, NOW())
  ON CONFLICT (external_id)
  DO UPDATE SET
    title       = EXCLUDED.title,
    price_cents = EXCLUDED.price_cents,
    updated_at  = EXCLUDED.updated_at
  WHERE
    (catalog_items.title, catalog_items.price_cents)
    IS DISTINCT FROM
    (EXCLUDED.title, EXCLUDED.price_cents)
  RETURNING id, external_id, (xmax = 0) AS inserted;
---

### Usage Notes

The `WHERE ... IS DISTINCT FROM` predicate skips dead tuple generation when incoming values match existing columns, and `(xmax = 0)` accurately distinguishes newly inserted rows from updated rows.
