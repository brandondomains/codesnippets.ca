# CodeSnippets.ca

A curated, zero-dependency static index of production-tested code snippets, CLI utilities, and reusable patterns across Python, Rust, JavaScript, Go, SQL, and Bash.

## Local Development

```bash
bundle install
bundle exec jekyll serve --livereload
```

## Adding a Snippet

Create a Markdown file inside `_snippets/`:

```markdown
---
title: "Descriptive Snippet Title"
description: "Clear summary of what this snippet solves and when to use it."
language: "Python"
runtime: "Python 3.12+"
category: "Data & I/O"
tags: [jsonl, streaming, generators]
gist_url: "https://gist.github.com/brandonhimpfen"
updated: 2026-12-06
code: |
  # Raw code copied to clipboard
---

Optional usage notes, edge cases, and examples in Markdown.
```

## Deployment

Configured for GitHub Pages with custom domain `codesnippets.ca` (`CNAME` included).
