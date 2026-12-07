---
title: "Deny access to login to WordPress, except for defined IP addresses."
description: "Self-contained .Htaccess code snippet synced from GitHub Gist."
language: "ApacheConf"
rouge_lang: "apacheconf"
category: "GitHub Gist"
filename: ".htaccess"
tags: [apacheconf]
gist_id: "6593212"
gist_url: "https://gist.github.com/brandonhimpfen/6593212"
updated: 2026-05-13
synced_from_gist: true
code: |
  <Files wp-login.php>
  Order Deny,Allow
  Deny from all
  Allow from xx.xx.xx.xx
  </Files>
---
