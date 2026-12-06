---
title: "Python: Concurrent Rate-Limited Fetcher"
slug: python-concurrent-rate-limited-fetcher
filename: bounded_gather.py
language: Python
lang_badge: py
category: Concurrency
difficulty: Intermediate
lines: 19
runtime: "Python >= 3.11"
tags: ["python", "asyncio", "semaphore", "concurrency"]
description: "Bound concurrent async tasks with `asyncio.Semaphore` and `TaskGroup` to avoid overwhelming upstream APIs."
gist_url: https://gist.github.com/brandonhimpfen/python-concurrent-rate-limited-fetcher
featured: false
code: |
  import asyncio
  from collections.abc import Awaitable, Callable, Iterable
  
  async def map_bounded[T, R](
      items: Iterable[T],
      worker: Callable[[T], Awaitable[R]],
      limit: int = 8,
  ) -> list[R]:
      sem = asyncio.Semaphore(limit)
  
      async def guarded(item: T) -> R:
          async with sem:
              return await worker(item)
  
      async with asyncio.TaskGroup() as tg:
          tasks = [tg.create_task(guarded(item)) for item in items]
  
      return [t.result() for t in tasks]
---

Uses Python 3.12 PEP 695 generic syntax and `asyncio.TaskGroup` so if any single worker raises an exception, sibling tasks are cancelled cleanly instead of leaking.
