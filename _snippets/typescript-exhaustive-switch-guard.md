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
description: "Enforce compile-time exhaustiveness checks on discriminated unions so adding a new union member breaks the build until handled."
gist_url: https://gist.github.com/brandonhimpfen/typescript-exhaustive-switch-guard
featured: true
code: |
  export function assertNever(value: never, message?: string): never {
    throw new Error(message ?? `Unhandled discriminated union member: ${JSON.stringify(value)}`);
  }
  
  type JobStatus = 'queued' | 'running' | 'failed';
  
  export function statusBadge(status: JobStatus): string {
    switch (status) {
      case 'queued':
        return 'Pending';
      case 'running':
        return 'In Progress';
      case 'failed':
        return 'Error';
      default:
        return assertNever(status);
    }
  }
---

If `'completed'` is later added to `JobStatus`, TypeScript immediately flags `assertNever(status)` at compile time because `'completed'` is not assignable to `never`.
