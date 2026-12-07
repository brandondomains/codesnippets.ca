---
title: "Use the following .htaccess snippet to block the Semalt.com crawler from crawling your site."
description: "Self-contained .Htaccess code snippet synced from GitHub Gist."
language: "Apache"
rouge_lang: "apache"
category: "GitHub Gist"
filename: ".htaccess"
tags: ["apache"]
gist_id: "79c1472de901f4c4086579dee63c4afe"
gist_url: "https://gist.github.com/brandonhimpfen/79c1472de901f4c4086579dee63c4afe"
updated: 2026-05-13
synced_from_gist: true
code: |2
  ## BLOCK SEMALT ##
  RewriteEngine on
  RewriteCond %{HTTP_REFERER} semalt\.com [NC]
  RewriteCond %{HTTP_REFERER} ^(.*)\.semalt\.com [NC]
  RewriteRule .* - [F]
  ## END BLOCK SEMALT ##
---
