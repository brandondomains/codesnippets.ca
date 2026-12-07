---
title: "Remove the WWW from the Beginning of the URL"
description: "Self-contained .Htaccess code snippet synced from GitHub Gist."
language: "ApacheConf"
rouge_lang: "apacheconf"
category: "GitHub Gist"
filename: ".htaccess"
tags: [apacheconf]
gist_id: "7727333"
gist_url: "https://gist.github.com/brandonhimpfen/7727333"
updated: 2026-05-13
synced_from_gist: true
code: |
  # Rewrite www.example.com → example.com
  <IfModule mod_rewrite.c>
      RewriteCond %{HTTPS} !=on
      RewriteCond %{HTTP_HOST} ^www\.(.+)$ [NC]
      RewriteRule ^ http://%1%{REQUEST_URI} [R=301,L]
  </IfModule>
---
