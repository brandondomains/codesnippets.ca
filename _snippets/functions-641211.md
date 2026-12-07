---
title: "WordPress: \"Remove WordPress Meta Generator\""
description: "Add the following to your theme’s functions.php file to remove WordPress’s generator meta tag."
language: "PHP"
rouge_lang: "php"
category: "GitHub Gist"
filename: "functions.php"
tags: [php]
gist_id: "6412112"
gist_url: "https://gist.github.com/brandonhimpfen/6412112"
updated: 2026-05-13
synced_from_gist: true
code: |
  // Remove WordPress Meta Generator
  remove_action('wp_head', 'wp_generator');
---
