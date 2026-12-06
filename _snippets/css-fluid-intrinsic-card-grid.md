---
title: "CSS: Fluid Intrinsic Card Grid"
slug: css-fluid-intrinsic-card-grid
filename: intrinsic-grid.css
language: CSS
lang_badge: css
category: Frontend
difficulty: Beginner
lines: 12
runtime: "All Modern Browsers"
tags: ["css", "grid", "responsive", "layout"]
description: "Create a responsive multi-column card grid without media queries using `repeat(auto-fill, minmax(...))`."
gist_url: https://gist.github.com/brandonhimpfen/css-fluid-intrinsic-card-grid
featured: false
code: |
  .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
    gap: 1.25rem;
    align-items: start;
  }
---

Wrapping `19rem` inside `min(100%, 19rem)` prevents horizontal overflow on narrow viewports below 304px without needing a single `@media` breakpoint.
