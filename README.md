# CodeSnippets.ca

Curated static index and interactive workbench of self-contained code snippets, utilities, and shell recipes.

## Local Development

```bash
bundle install
bundle exec jekyll serve --livereload
```

## Adding a Snippet

Add a Markdown file in `_snippets/`:

```markdown
---
title: "Descriptive Snippet Title"
description: "Clear summary of what this snippet solves."
language: "Python"
runtime: "Python 3.12+"
category: "Data & I/O"
filename: "example.py"
tags: [jsonl, streaming, generators]
gist_url: "https://gist.github.com/brandonhimpfen"
updated: 2026-12-06
code: |
  # Raw code copied to clipboard
---

Optional usage notes in Markdown.
```
