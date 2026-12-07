---
title: "Display a WordPress menu as a Twitter Bootstrap list group panel. Make sure to change the panel title, text and on line 2"
description: "change the \"menu-id\""
language: "PHP"
rouge_lang: "php"
category: "GitHub Gist"
filename: "menu-panel.php"
tags: [php]
gist_id: "8757771"
gist_url: "https://gist.github.com/brandonhimpfen/8757771"
updated: 2026-05-13
synced_from_gist: true
code: |
  	echo '<div class="panel panel-default"><div class="panel-heading">Title Goes Here</div><div class="panel-body"><p>Description or whatever you want goes here.</p></div><ul class="list-group nav">';
  	wp_nav_menu( array( 'container' => false, 'menu_class' => 'list-group-item', 'theme_location' => 'menu-id', 'after' => '', 'items_wrap' => '%3$s' ));
  	echo '</ul></div>';
---
