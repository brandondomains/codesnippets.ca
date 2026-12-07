---
title: "Increase or Decrease WordPress JPEG Quality"
description: "Self-contained Functions code snippet synced from GitHub Gist."
language: "Hack"
rouge_lang: "hack"
category: "GitHub Gist"
filename: "functions.php"
tags: [hack]
gist_id: "7727254"
gist_url: "https://gist.github.com/brandonhimpfen/7727254"
updated: 2026-05-13
synced_from_gist: true
code: |
  // Increase or decrease JPEG quality
  function himpfen_jpeg_quality() {
  	return 100;
  }
  add_filter( 'jpeg_quality', 'himpfen_jpeg_quality' );
---
