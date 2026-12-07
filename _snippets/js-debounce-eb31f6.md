---
title: "A simple, dependency-free JavaScript debounce utility for limiting how often a function executes."
description: "Self-contained Js Debounce code snippet synced from GitHub Gist."
language: "JavaScript"
rouge_lang: "javascript"
category: "GitHub Gist"
filename: "js-debounce.js"
tags: ["javascript"]
gist_id: "eb31f6750fb00c0370c62885024cbf11"
gist_url: "https://gist.github.com/brandonhimpfen/eb31f6750fb00c0370c62885024cbf11"
updated: 2026-05-13
synced_from_gist: true
code: |2
  /**
   * debounce(fn, wait)
   *
   * Delays invoking `fn` until after `wait` milliseconds have elapsed
   * since the last time the debounced function was called.
   *
   * Common use cases:
   * - Resize events
   * - Scroll handlers
   * - Input / search fields
   *
   * @param {Function} fn    Function to debounce
   * @param {number} wait   Delay in milliseconds
   * @returns {Function}    Debounced function
   */

  function debounce(fn, wait = 300) {
    let timeoutId;

    return function (...args) {
      const context = this;

      clearTimeout(timeoutId);

      timeoutId = setTimeout(() => {
        fn.apply(context, args);
      }, wait);
    };
  }

  /* ---------------------------------------------------------------------------
   * Example usage
   * ---------------------------------------------------------------------------
   *
   * Debounce is useful when you want to limit how often a function runs,
   * especially for events that fire frequently (resize, scroll, input).
   *
   * In this example, `handleResize` will only run once the user has stopped
   * resizing the window for 250ms.
   *
   * ------------------------------------------------------------------------- */

  const handleResize = debounce(() => {
    console.log('Window resized');
  }, 250);

  window.addEventListener('resize', handleResize);
---
