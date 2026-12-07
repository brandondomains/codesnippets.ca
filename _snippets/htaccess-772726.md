---
title: "Force Trailing Slash at the end of URLs"
description: "Self-contained .Htaccess code snippet synced from GitHub Gist."
language: "ApacheConf"
rouge_lang: "apacheconf"
category: "GitHub Gist"
filename: ".htaccess"
tags: [apacheconf]
gist_id: "7727262"
gist_url: "https://gist.github.com/brandonhimpfen/7727262"
updated: 2026-05-13
synced_from_gist: true
code: |
  <IfModule mod_rewrite.c>
  RewriteCond %{REQUEST_URI} /+[^\.]+$
  RewriteRule ^(.+[^/])$ %{REQUEST_URI}/ [R=301,L]
  </IfModule>
---
