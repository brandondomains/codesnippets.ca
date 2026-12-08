---
title: "Reusable CSS button reset with accessible defaults, consistent typography, focus states, disabled styling, and modern interaction states."
description: "Self-contained Css Modern Button Reset code snippet synced from GitHub Gist."
language: "CSS"
rouge_lang: "css"
category: "GitHub Gist"
filename: "css-modern-button-reset.css"
tags: ["css"]
gist_id: "773eadb31135cfbcbad6ee211a66e0a1"
gist_url: "https://gist.github.com/brandonhimpfen/773eadb31135cfbcbad6ee211a66e0a1"
updated: 2026-12-08
synced_from_gist: true
code: |2

  /* Modern button reset */

  button,
  input[type="button"],
  input[type="submit"],
  input[type="reset"] {
      appearance: none;
      border: 0;
      margin: 0;
      padding: 0;
      background: none;
      color: inherit;
      font: inherit;
      letter-spacing: inherit;
      line-height: inherit;
      text-align: inherit;
      text-decoration: none;
      cursor: pointer;
  }

  /* Consistent box sizing */

  button,
  input[type="button"],
  input[type="submit"],
  input[type="reset"] {
      box-sizing: border-box;
  }

  /* Remove default inner padding in Firefox */

  button::-moz-focus-inner {
      border: 0;
      padding: 0;
  }

  /* Accessible keyboard focus */

  button:focus-visible,
  input[type="button"]:focus-visible,
  input[type="submit"]:focus-visible,
  input[type="reset"]:focus-visible {
      outline: 2px solid currentColor;
      outline-offset: 3px;
  }

  /* Disabled state */

  button:disabled,
  input[type="button"]:disabled,
  input[type="submit"]:disabled,
  input[type="reset"]:disabled {
      cursor: not-allowed;
      opacity: 0.55;
  }

  /* Prevent interaction feedback on disabled controls */

  button:disabled:hover,
  input[type="button"]:disabled:hover,
  input[type="submit"]:disabled:hover,
  input[type="reset"]:disabled:hover {
      filter: none;
  }

  /* Respect reduced motion preferences */

  @media (prefers-reduced-motion: no-preference) {
      button,
      input[type="button"],
      input[type="submit"],
      input[type="reset"] {
          transition:
              background-color 150ms ease,
              color 150ms ease,
              border-color 150ms ease,
              box-shadow 150ms ease,
              opacity 150ms ease;
      }
  }
---
