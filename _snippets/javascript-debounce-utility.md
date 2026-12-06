---
title: "JavaScript: Debounce Utility"
slug: javascript-debounce-utility
filename: debounce.js
language: JavaScript
lang_badge: js
category: Frontend
difficulty: Beginner
lines: 16
runtime: "ES2020+"
tags: ["javascript", "debounce", "ui", "events"]
description: "A lightweight debounce wrapper with a `.cancel()` handle for search inputs, resize listeners, and autosave."
gist_url: https://gist.github.com/brandonhimpfen/javascript-debounce-utility
featured: false
code: |
  export function debounce(fn, waitMs = 200) {
    let timerId = null;
  
    function debounced(...args) {
      clearTimeout(timerId);
      timerId = setTimeout(() => {
        timerId = null;
        fn.apply(this, args);
      }, waitMs);
    }
  
    debounced.cancel = () => {
      clearTimeout(timerId);
      timerId = null;
    };
  
    return debounced;
  }
---

Attaching `.cancel()` lets component teardown hooks clear pending timers so callbacks never fire after a view or modal unmounts.
