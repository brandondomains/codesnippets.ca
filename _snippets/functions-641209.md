---
title: "WordPress: \"Add HTML5 Shim To Your Theme’s Header\""
description: "Add this function to your theme’s functions.php file."
language: "Hack"
rouge_lang: "hack"
category: "GitHub Gist"
filename: "functions.php"
tags: [hack]
gist_id: "6412098"
gist_url: "https://gist.github.com/brandonhimpfen/6412098"
updated: 2026-05-13
synced_from_gist: true
code: |
  // add HTML5Shim to your theme's header
  function html5_shim () {
      echo '<!--[if lt IE 9]><script src="http://html5shim.googlecode.com/svn/trunk/html5.js"></script><![endif]-->';
  }
  add_action('wp_head', 'html5_shim');
---
