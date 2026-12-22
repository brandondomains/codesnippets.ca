---
title: "Practical CSS centering patterns using Flexbox and Grid for horizontal, vertical, and two-dimensional alignment."
description: "Self-contained Css Center Anything code snippet synced from GitHub Gist."
language: "CSS"
rouge_lang: "css"
category: "GitHub Gist"
filename: "css-center-anything.css"
tags: ["css"]
gist_id: "9e29116a24c8a39f9775394234bb15ce"
gist_url: "https://gist.github.com/brandonhimpfen/9e29116a24c8a39f9775394234bb15ce"
updated: 2026-12-21
synced_from_gist: true
code: |2
  /* CSS: Center anything
   *
   * Reusable centering patterns using CSS Grid and Flexbox.
   */


  /* 1. Center horizontally and vertically with Flexbox */

  .center-flex {
      display: flex;
      justify-content: center;
      align-items: center;
  }


  /* 2. Center horizontally and vertically with Grid */

  .center-grid {
      display: grid;
      place-items: center;
  }


  /* 3. Center horizontally with Flexbox */

  .center-horizontal-flex {
      display: flex;
      justify-content: center;
  }


  /* 4. Center vertically with Flexbox */

  .center-vertical-flex {
      display: flex;
      align-items: center;
  }


  /* 5. Center horizontally with Grid */

  .center-horizontal-grid {
      display: grid;
      justify-items: center;
  }


  /* 6. Center vertically with Grid */

  .center-vertical-grid {
      display: grid;
      align-items: center;
  }


  /* 7. Center a fixed-width block */

  .center-block {
      width: min(100%, 40rem);
      margin-inline: auto;
  }


  /* 8. Center text */

  .center-text {
      text-align: center;
  }


  /* 9. Center an absolutely positioned element */

  .center-absolute {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
  }


  /* 10. Center an element using auto margins in Flexbox */

  .center-flex-item {
      display: flex;
  }

  .center-flex-item > * {
      margin: auto;
  }


  /* 11. Center an element using auto margins in Grid */

  .center-grid-item {
      display: grid;
  }

  .center-grid-item > * {
      margin: auto;
  }


  /* 12. Center a full-page content container */

  .center-page {
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 1rem;
  }


  /* 13. Center content within a viewport-sized container */

  .center-viewport {
      min-height: 100dvh;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 1rem;
  }


  /* 14. Center multiple items with Flexbox */

  .center-flex-group {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      align-items: center;
      gap: 1rem;
  }


  /* 15. Center multiple items with Grid */

  .center-grid-group {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
      place-items: center;
      gap: 1rem;
  }
---
