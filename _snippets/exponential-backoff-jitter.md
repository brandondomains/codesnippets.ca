---
title: "Exponential Backoff with Full Jitter"
description: "Resilient retry wrapper using capped exponential backoff and full random jitter to prevent thundering-herd retries against rate-limited APIs."
language: "Python"
rouge_lang: "python"
runtime: "Python 3.10+"
category: "Networking"
filename: "retry_backoff.py"
tags: [retry, resilience, http, stdlib]
gist_url: "https://gist.github.com/brandonhimpfen"
updated: 2026-12-04
code: |
  import random
  import time
  from collections.abc import Callable
  from typing import TypeVar

  T = TypeVar("T")


  def retry_with_jitter(
      fn: Callable[[], T],
      *,
      max_attempts: int = 5,
      base_delay: float = 0.25,
      max_delay: float = 15.0,
      retry_on: tuple[type[Exception], ...] = (Exception,),
  ) -> T:
      for attempt in range(1, max_attempts + 1):
          try:
              return fn()
          except retry_on:
              if attempt == max_attempts:
                  raise
              ceiling = min(max_delay, base_delay * (2 ** (attempt - 1)))
              time.sleep(random.uniform(0.0, ceiling))
      raise RuntimeError("Unreachable retry state")
---

### Usage Notes

Pass a narrow tuple to `retry_on` (such as `(TimeoutError, ConnectionError)`) so programmer bugs like `ValueError` or `KeyError` fail immediately rather than retrying.
