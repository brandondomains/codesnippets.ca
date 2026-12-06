# CodeSnippets.ca

A developer-focused Jekyll static site for indexing, previewing, and copying dependency-light code snippets backed by canonical GitHub Gists.

## Structure

```text
.
├── _config.yml
├── _data/snippets.json
├── _includes/
│   ├── footer.html
│   ├── header.html
│   └── snippet-card.html
├── _layouts/
│   ├── default.html
│   └── snippet.html
├── _snippets/
├── assets/
│   ├── css/styles.css
│   ├── images/logo.svg
│   └── js/site.js
├── snippets/index.html
└── index.html
```

## Snippet Front Matter Format

Each entry in `_snippets/` defines metadata and inline source code so static search and one-click copying work without runtime JSON fetches:

```yaml
---
title: "TypeScript: Exhaustive Switch Guard"
slug: typescript-exhaustive-switch-guard
filename: assertNever.ts
language: TypeScript
lang_badge: ts
category: TypeScript
difficulty: Beginner
lines: 18
runtime: "TypeScript >= 5.0"
tags: ["typescript", "discriminated-unions", "type-safety", "never"]
description: "Enforce compile-time exhaustiveness checks on discriminated unions."
gist_url: https://gist.github.com/brandonhimpfen/typescript-exhaustive-switch-guard
featured: true
code: |
  export function assertNever(value: never, message?: string): never {
    throw new Error(message ?? `Unhandled discriminated union member: ${JSON.stringify(value)}`);
  }
---
```

## Local Development

```bash
bundle install
bundle exec jekyll serve
```
