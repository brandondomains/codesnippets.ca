---
title: "Common SQL window function examples for PostgreSQL, including ROW_NUMBER, RANK, DENSE_RANK, running totals, moving averages, LAG, LEAD, FIRST_VALUE, LAST_VALUE, and NTILE."
description: "Self-contained Sql Window Functions Examples code snippet synced from GitHub Gist."
language: "SQL"
rouge_lang: "sql"
category: "GitHub Gist"
filename: "sql-window-functions-examples.sql"
tags: ["sql"]
gist_id: "481a5d0453a0d529635c53b3516f6ed4"
gist_url: "https://gist.github.com/brandonhimpfen/481a5d0453a0d529635c53b3516f6ed4"
updated: 2026-07-12
synced_from_gist: true
code: |2
  -- SQL Window Function Examples (PostgreSQL)
  --
  -- Window functions perform calculations across related rows without
  -- collapsing them like GROUP BY.
  --
  -- General syntax:
  --
  --   function(...) OVER (
  --       PARTITION BY ...
  --       ORDER BY ...
  --   )
  --
  -- Documentation:
  -- https://www.postgresql.org/docs/current/tutorial-window.html


  /* --------------------------------------------------------------------------
     Example table
  --------------------------------------------------------------------------- */

  CREATE TABLE sales (
      id          BIGSERIAL PRIMARY KEY,
      salesperson TEXT,
      region      TEXT,
      sale_date   DATE,
      amount      NUMERIC(10,2)
  );


  /* --------------------------------------------------------------------------
     Sample data
  --------------------------------------------------------------------------- */

  INSERT INTO sales (salesperson, region, sale_date, amount)
  VALUES
  ('Alice', 'North', '2025-01-01', 100),
  ('Alice', 'North', '2025-01-05', 150),
  ('Bob',   'North', '2025-01-03', 125),
  ('Bob',   'North', '2025-01-06', 200),
  ('Carol', 'South', '2025-01-02', 175),
  ('Carol', 'South', '2025-01-04', 120);


  /* --------------------------------------------------------------------------
     1. ROW_NUMBER()
  --------------------------------------------------------------------------- */

  SELECT
      salesperson,
      amount,
      ROW_NUMBER() OVER (
          ORDER BY amount DESC
      ) AS row_num
  FROM sales;


  /* --------------------------------------------------------------------------
     2. RANK()
  --------------------------------------------------------------------------- */

  SELECT
      salesperson,
      amount,
      RANK() OVER (
          ORDER BY amount DESC
      ) AS rank
  FROM sales;


  /* --------------------------------------------------------------------------
     3. DENSE_RANK()
  --------------------------------------------------------------------------- */

  SELECT
      salesperson,
      amount,
      DENSE_RANK() OVER (
          ORDER BY amount DESC
      ) AS dense_rank
  FROM sales;


  /* --------------------------------------------------------------------------
     4. Running total
  --------------------------------------------------------------------------- */

  SELECT
      sale_date,
      amount,
      SUM(amount) OVER (
          ORDER BY sale_date
      ) AS running_total
  FROM sales;


  /* --------------------------------------------------------------------------
     5. Running total per salesperson
  --------------------------------------------------------------------------- */

  SELECT
      salesperson,
      sale_date,
      amount,
      SUM(amount) OVER (
          PARTITION BY salesperson
          ORDER BY sale_date
      ) AS running_total
  FROM sales;


  /* --------------------------------------------------------------------------
     6. Running average
  --------------------------------------------------------------------------- */

  SELECT
      sale_date,
      amount,
      AVG(amount) OVER (
          ORDER BY sale_date
      ) AS running_average
  FROM sales;


  /* --------------------------------------------------------------------------
     7. Moving average (last 3 rows)
  --------------------------------------------------------------------------- */

  SELECT
      sale_date,
      amount,
      AVG(amount) OVER (
          ORDER BY sale_date
          ROWS BETWEEN 2 PRECEDING
                   AND CURRENT ROW
      ) AS moving_average
  FROM sales;


  /* --------------------------------------------------------------------------
     8. Previous row (LAG)
  --------------------------------------------------------------------------- */

  SELECT
      sale_date,
      amount,
      LAG(amount) OVER (
          ORDER BY sale_date
      ) AS previous_sale
  FROM sales;


  /* --------------------------------------------------------------------------
     9. Next row (LEAD)
  --------------------------------------------------------------------------- */

  SELECT
      sale_date,
      amount,
      LEAD(amount) OVER (
          ORDER BY sale_date
      ) AS next_sale
  FROM sales;


  /* --------------------------------------------------------------------------
     10. Difference from previous sale
  --------------------------------------------------------------------------- */

  SELECT
      sale_date,
      amount,
      amount
        - LAG(amount) OVER (
              ORDER BY sale_date
          ) AS difference
  FROM sales;


  /* --------------------------------------------------------------------------
     11. FIRST_VALUE()
  --------------------------------------------------------------------------- */

  SELECT
      salesperson,
      sale_date,
      amount,
      FIRST_VALUE(amount) OVER (
          PARTITION BY salesperson
          ORDER BY sale_date
      ) AS first_sale
  FROM sales;


  /* --------------------------------------------------------------------------
     12. LAST_VALUE()
  --------------------------------------------------------------------------- */

  SELECT
      salesperson,
      sale_date,
      amount,
      LAST_VALUE(amount) OVER (
          PARTITION BY salesperson
          ORDER BY sale_date
          ROWS BETWEEN UNBOUNDED PRECEDING
                   AND UNBOUNDED FOLLOWING
      ) AS last_sale
  FROM sales;


  /* --------------------------------------------------------------------------
     13. NTILE()
  --------------------------------------------------------------------------- */

  SELECT
      salesperson,
      amount,
      NTILE(4) OVER (
          ORDER BY amount DESC
      ) AS quartile
  FROM sales;


  /* --------------------------------------------------------------------------
     14. Percent rank
  --------------------------------------------------------------------------- */

  SELECT
      salesperson,
      amount,
      PERCENT_RANK() OVER (
          ORDER BY amount
      ) AS percent_rank
  FROM sales;


  /* --------------------------------------------------------------------------
     15. Cumulative distribution
  --------------------------------------------------------------------------- */

  SELECT
      salesperson,
      amount,
      CUME_DIST() OVER (
          ORDER BY amount
      ) AS cumulative_distribution
  FROM sales;


  /* --------------------------------------------------------------------------
     16. Useful notes
  --------------------------------------------------------------------------- */

  -- PARTITION BY
  --   Creates independent windows (similar to GROUP BY, but rows are retained).

  -- ORDER BY
  --   Defines calculation order within each partition.

  -- ROWS BETWEEN ...
  --   Defines the window frame used by aggregate window functions.

  -- ROW_NUMBER()
  --   Sequential numbering (never ties).

  -- RANK()
  --   Equal values share a rank, leaving gaps.

  -- DENSE_RANK()
  --   Equal values share a rank without gaps.

  -- LAG() / LEAD()
  --   Access previous or following rows without self joins.

  -- FIRST_VALUE() / LAST_VALUE()
  --   Return values from the beginning/end of the current window.

  -- Window functions are evaluated after WHERE and GROUP BY,
  -- but before the final ORDER BY.
---
