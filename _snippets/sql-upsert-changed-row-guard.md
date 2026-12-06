---
title: "SQL: Upsert with Changed-Row Guard"
slug: sql-upsert-changed-row-guard
filename: upsert_if_changed.sql
language: SQL
lang_badge: sql
category: Databases
difficulty: Intermediate
lines: 16
runtime: "PostgreSQL >= 15"
tags: ["sql", "postgres", "upsert", "performance"]
description: "Avoid dead tuples and unnecessary index writes during PostgreSQL `ON CONFLICT` upserts by skipping unchanged rows."
gist_url: https://gist.github.com/brandonhimpfen/sql-upsert-changed-row-guard
featured: false
code: |
  INSERT INTO telemetry_devices (device_id, firmware_version, last_seen)
  VALUES (:device_id, :firmware_version, :last_seen)
  ON CONFLICT (device_id) DO UPDATE
  SET
    firmware_version = EXCLUDED.firmware_version,
    last_seen = EXCLUDED.last_seen
  WHERE (telemetry_devices.firmware_version, telemetry_devices.last_seen)
     IS DISTINCT FROM (EXCLUDED.firmware_version, EXCLUDED.last_seen);
---

`IS DISTINCT FROM` handles `NULL` comparisons safely without requiring verbose `COALESCE` checks, preventing bloat from no-op updates during bulk sync jobs.
