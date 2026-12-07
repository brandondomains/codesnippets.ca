---
title: "Disallow outside access of your wp-config.php file."
description: "Self-contained .Htaccess code snippet synced from GitHub Gist."
language: "ApacheConf"
rouge_lang: "apacheconf"
category: "GitHub Gist"
filename: ".htaccess"
tags: [apacheconf]
gist_id: "6581796"
gist_url: "https://gist.github.com/brandonhimpfen/6581796"
updated: 2026-05-13
synced_from_gist: true
code: |
  <files wp-config.php>
  order allow,deny
  deny from all
  </files>
---
