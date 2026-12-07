---
title: "WordPress: \"Disable Admin Bar When Logged In\""
description: "Add the following to your theme’s functions.php file to remove the admin menu bar from your website when logged into WordPress."
language: "PHP"
rouge_lang: "php"
category: "GitHub Gist"
filename: "functions.php"
tags: [php]
gist_id: "6412103"
gist_url: "https://gist.github.com/brandonhimpfen/6412103"
updated: 2026-05-13
synced_from_gist: true
code: |
  // Remove admin bar
  add_filter('show_admin_bar', '__return_false');
---
