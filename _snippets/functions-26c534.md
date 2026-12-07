---
title: "Display the content of one page in another page."
description: "Self-contained Functions code snippet synced from GitHub Gist."
language: "PHP"
rouge_lang: "php"
category: "GitHub Gist"
filename: "functions.php"
tags: [php]
gist_id: "26c534ddf8a146c238af"
gist_url: "https://gist.github.com/brandonhimpfen/26c534ddf8a146c238af"
updated: 2026-05-13
synced_from_gist: true
code: |
  function get_post_page_content( $atts ) {
  	
       extract( shortcode_atts( array(
            'id' => null,
            'title' => false,
       ), $atts ) );

       $the_query = new WP_Query( 'page_id='.$id );
            while ( $the_query->have_posts() ) {
                 $the_query->the_post();
                      if($title == true){
                           the_title();
  			        }
  			        the_content();
            }
       wp_reset_postdata();

  }
  add_shortcode( 'get_content', 'get_post_page_content' );
---
