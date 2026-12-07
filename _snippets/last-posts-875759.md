---
title: "Creates a list group of the last 5 posts in WordPress, using Twitter's Bootstrap panel. More or less of 5 posts? Change line 2."
description: "Self-contained Last Posts code snippet synced from GitHub Gist."
language: "PHP"
rouge_lang: "php"
category: "GitHub Gist"
filename: "last-posts.php"
tags: [php]
gist_id: "8757590"
gist_url: "https://gist.github.com/brandonhimpfen/8757590"
updated: 2026-05-13
synced_from_gist: true
code: |
  	echo '<div class="panel panel-default"><div class="panel-heading">Last Five Posts</div><div class="panel-body"><p>Here are the latest posts:</p></div><ul class="list-group nav">';
  	$args = array( 'numberposts' => '5' );
  	$recent_posts = wp_get_recent_posts( $args );
  	foreach( $recent_posts as $recent ){
  		echo '<li><a href="' . get_permalink($recent["ID"]) . '" title="'.esc_attr($recent["post_title"]).'" >' .   $recent["post_title"].'</a> </li> ';
  	}
  	echo '</ul></div>';	
---
