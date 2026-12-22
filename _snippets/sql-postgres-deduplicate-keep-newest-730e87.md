---
title: "PostgreSQL examples for identifying and removing duplicate rows while retaining the newest record using ROW_NUMBER, CTEs, and DELETE."
description: "Self-contained Sql Postgres Deduplicate Keep Newest code snippet synced from GitHub Gist."
language: "SQL"
rouge_lang: "sql"
category: "GitHub Gist"
filename: "sql-postgres-deduplicate-keep-newest.sql"
tags: ["sql"]
gist_id: "730e87f40993ed7ba4e83b40d642e9d1"
gist_url: "https://gist.github.com/brandonhimpfen/730e87f40993ed7ba4e83b40d642e9d1"
updated: 2026-12-21
synced_from_gist: true
code: |2
  -- PostgreSQL: Deduplicate rows while keeping the newest
  --
  -- Demonstrates how to identify, preview, and remove duplicate
  -- records while retaining the newest record in each group.
  --
  -- Example duplicate key: email + event_type.


  -- 1. Example table

  CREATE TABLE events (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      email TEXT NOT NULL,
      event_type TEXT NOT NULL,
      payload JSONB,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );


  -- 2. Identify duplicate rows

  SELECT
      id,
      email,
      event_type,
      created_at,
      ROW_NUMBER() OVER (
          PARTITION BY email, event_type
          ORDER BY created_at DESC, id DESC
      ) AS row_num
  FROM events;


  -- 3. Preview rows that will be deleted

  WITH ranked AS (
      SELECT
          id,
          ROW_NUMBER() OVER (
              PARTITION BY email, event_type
              ORDER BY created_at DESC, id DESC
          ) AS row_num
      FROM events
  )
  SELECT e.*
  FROM events AS e
  JOIN ranked AS r ON r.id = e.id
  WHERE r.row_num > 1
  ORDER BY e.email, e.event_type, e.created_at;


  -- 4. Delete duplicates while keeping the newest

  BEGIN;

  WITH ranked AS (
      SELECT
          id,
          ROW_NUMBER() OVER (
              PARTITION BY email, event_type
              ORDER BY created_at DESC, id DESC
          ) AS row_num
      FROM events
  ),
  deleted AS (
      DELETE FROM events AS e
      USING ranked AS r
      WHERE e.id = r.id
        AND r.row_num > 1
      RETURNING e.id
  )
  SELECT COUNT(*) AS deleted_rows
  FROM deleted;

  -- Review the results before committing.
  -- Use ROLLBACK instead if you want to undo the operation.

  COMMIT;


  -- 5. Prevent future duplicates

  -- Only create this index if the business rules require
  -- email + event_type to be unique.

  CREATE UNIQUE INDEX idx_events_email_event_type
  ON events (email, event_type);


  -- 6. Alternative: Deduplicate using another grouping key

  -- Example: Keep the newest customer record for each external_id.

  WITH ranked AS (
      SELECT
          id,
          ROW_NUMBER() OVER (
              PARTITION BY external_id
              ORDER BY updated_at DESC, id DESC
          ) AS row_num
      FROM customer_records
  )
  DELETE FROM customer_records AS c
  USING ranked AS r
  WHERE c.id = r.id
    AND r.row_num > 1;
---
