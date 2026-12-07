---
layout: default
title: "About & License"
permalink: /about/
description: "About CodeSnippets.ca, editorial standards, and MIT open-source licensing."
---

<section class="about-shell container prose">
  <h1>About CodeSnippets.ca</h1>
  <p class="lead">
    <strong>CodeSnippets.ca</strong> is a curated reference library of small, self-contained, production-tested code recipes maintained by <a href="https://himpfen.com" target="_blank" rel="noopener noreferrer">Brandon Himpfen</a>.
  </p>

  <h2>Editorial Standards</h2>
  <ul>
    <li><strong>Standard library first:</strong> Snippets rely on native language standard libraries or ubiquitous POSIX tools wherever practical so you can paste them into existing codebases without adding third-party packages.</li>
    <li><strong>Explicit error handling:</strong> Every recipe handles timeouts, malformed inputs, and clean resource teardown rather than omitting edge cases for brevity.</li>
    <li><strong>Automated Gist synchronization:</strong> Each snippet is synced directly from its canonical <a href="https://gist.github.com/brandonhimpfen" target="_blank" rel="noopener noreferrer">GitHub Gist</a> via scheduled GitHub Actions workflows and highlighted at build time with Rouge.</li>
  </ul>

  <h2>Open Source License (MIT)</h2>
  <p>
    Unless otherwise noted in a specific snippet header, all code published on CodeSnippets.ca is released under the <strong>MIT License</strong>. You are free to copy, modify, and use these snippets in personal, open-source, and commercial software without attribution.
  </p>
</section>
