---
title: "PostgreSQL UPSERT patterns using INSERT ... ON CONFLICT, including DO NOTHING, DO UPDATE, composite keys, conditional updates, and RETURNING examples."
description: "Self-contained Sql Postgres Upsert Examples code snippet synced from GitHub Gist."
language: "SQL"
rouge_lang: "sql"
category: "GitHub Gist"
filename: "sql-postgres-upsert-examples.sql"
tags: ["sql"]
gist_id: "8721fcacbdfa112acc67eb72a7a7e860"
gist_url: "https://gist.github.com/brandonhimpfen/8721fcacbdfa112acc67eb72a7a7e860"
updated: 2026-07-12
synced_from_gist: true
code: |2
  -- PostgreSQL UPSERT Examples
  --
  -- UPSERT allows you to insert a row or update an existing row when a
  -- uniqueness constraint would otherwise be violated.
  --
  -- Syntax:
  --
  --   INSERT ...
  --   ON CONFLICT (...)
  --   DO NOTHING
  --
  -- or
  --
  --   INSERT ...
  --   ON CONFLICT (...)
  --   DO UPDATE SET ...
  --
  -- Requires:
  -- - PRIMARY KEY
  -- - UNIQUE constraint
  -- - UNIQUE index
  --
  -- Documentation:
  -- https://www.postgresql.org/docs/current/sql-insert.html


  /* --------------------------------------------------------------------------
     Example table
  --------------------------------------------------------------------------- */

  CREATE TABLE users (
      id         BIGSERIAL PRIMARY KEY,
      email      TEXT UNIQUE NOT NULL,
      full_name  TEXT NOT NULL,
      last_login TIMESTAMPTZ,
      updated_at TIMESTAMPTZ DEFAULT now()
  );


  /* --------------------------------------------------------------------------
     1. Ignore duplicates
  --------------------------------------------------------------------------- */

  INSERT INTO users (email, full_name)
  VALUES ('alice@example.com', 'Alice')
  ON CONFLICT (email)
  DO NOTHING;


  /* --------------------------------------------------------------------------
     2. Update existing row
  --------------------------------------------------------------------------- */

  INSERT INTO users (email, full_name)
  VALUES ('alice@example.com', 'Alice Smith')
  ON CONFLICT (email)
  DO UPDATE
  SET
      full_name = EXCLUDED.full_name,
      updated_at = now();


  /* --------------------------------------------------------------------------
     3. Update multiple columns
  --------------------------------------------------------------------------- */

  INSERT INTO users (
      email,
      full_name,
      last_login
  )
  VALUES (
      'alice@example.com',
      'Alice Smith',
      now()
  )
  ON CONFLICT (email)
  DO UPDATE
  SET
      full_name  = EXCLUDED.full_name,
      last_login = EXCLUDED.last_login,
      updated_at = now();


  /* --------------------------------------------------------------------------
     4. Preserve existing values with COALESCE
  --------------------------------------------------------------------------- */

  INSERT INTO users (
      email,
      full_name,
      last_login
  )
  VALUES (
      'alice@example.com',
      'Alice',
      NULL
  )
  ON CONFLICT (email)
  DO UPDATE
  SET
      last_login = COALESCE(
          EXCLUDED.last_login,
          users.last_login
      );


  /* --------------------------------------------------------------------------
     5. Conditional update
  --------------------------------------------------------------------------- */

  INSERT INTO users (
      email,
      last_login
  )
  VALUES (
      'alice@example.com',
      now()
  )
  ON CONFLICT (email)
  DO UPDATE
  SET
      last_login = EXCLUDED.last_login
  WHERE users.last_login IS NULL
     OR EXCLUDED.last_login > users.last_login;


  /* --------------------------------------------------------------------------
     6. Composite unique key
  --------------------------------------------------------------------------- */

  CREATE TABLE memberships (
      organization_id BIGINT,
      user_id         BIGINT,
      role            TEXT,

      UNIQUE (organization_id, user_id)
  );

  INSERT INTO memberships (
      organization_id,
      user_id,
      role
  )
  VALUES (
      1,
      42,
      'admin'
  )
  ON CONFLICT (
      organization_id,
      user_id
  )
  DO UPDATE
  SET role = EXCLUDED.role;


  /* --------------------------------------------------------------------------
     7. Return inserted or updated row
  --------------------------------------------------------------------------- */

  INSERT INTO users (
      email,
      full_name
  )
  VALUES (
      'alice@example.com',
      'Alice'
  )
  ON CONFLICT (email)
  DO UPDATE
  SET
      full_name = EXCLUDED.full_name
  RETURNING *;


  /* --------------------------------------------------------------------------
     8. Increment counters
  --------------------------------------------------------------------------- */

  CREATE TABLE page_views (
      page TEXT PRIMARY KEY,
      views BIGINT NOT NULL DEFAULT 0
  );

  INSERT INTO page_views (
      page,
      views
  )
  VALUES (
      '/about',
      1
  )
  ON CONFLICT (page)
  DO UPDATE
  SET
      views = page_views.views + 1;


  /* --------------------------------------------------------------------------
     9. Update only when data changed
  --------------------------------------------------------------------------- */

  INSERT INTO users (
      email,
      full_name
  )
  VALUES (
      'alice@example.com',
      'Alice'
  )
  ON CONFLICT (email)
  DO UPDATE
  SET
      full_name = EXCLUDED.full_name,
      updated_at = now()
  WHERE users.full_name IS DISTINCT FROM EXCLUDED.full_name;


  /* --------------------------------------------------------------------------
     10. Useful notes
  --------------------------------------------------------------------------- */

  -- EXCLUDED.column
  --   Refers to the value from the attempted INSERT.

  -- table.column
  --   Refers to the existing row already stored.

  -- ON CONFLICT only works with:
  --   • PRIMARY KEY
  --   • UNIQUE constraint
  --   • UNIQUE index

  -- IS DISTINCT FROM is often preferable to != because it handles NULL safely.

  -- RETURNING can be used to retrieve the inserted or updated row without
  -- issuing a second SELECT.

  -- Avoid unnecessary updates if possible, especially on heavily updated
  -- tables, as every UPDATE creates a new row version in PostgreSQL.
---
