---
title: "Example CSS to override Gravity Forms for WordPress styling."
description: "Self-contained Gravityforms code snippet synced from GitHub Gist."
language: "CSS"
rouge_lang: "css"
category: "GitHub Gist"
filename: "gravityforms.css"
tags: [css]
gist_id: "7568036"
gist_url: "https://gist.github.com/brandonhimpfen/7568036"
updated: 2026-05-13
synced_from_gist: true
code: |
  .medium:-moz-placeholder {
  color:#999
  }
  .medium::-moz-placeholder {
  color:#999
  }
  .medium:-ms-input-placeholder {
  color:#999
  }
  .medium::-webkit-input-placeholder {
  color:#999
  }
  .medium {
  	display: block;
  	width: 100%;
  	height: 34px;
  	padding: 6px 12px;
  	font-size: 14px;
  	line-height: 1.428571429;
  	color: #555;
  	vertical-align: middle;
  	background-color: #fff;
  	border: 1px solid #ccc;
  	border-radius: 4px;
  	-webkit-box-shadow: inset 0 1px 1px rgba(0,0,0,.075);
  	box-shadow: inset 0 1px 1px rgba(0,0,0,.075);
  	-webkit-transition: border-color ease-in-out .15s, box-shadow ease-in-out .15s;
  	transition: border-color ease-in-out .15s, box-shadow ease-in-out .15s
  }
  .medium:focus {
  	border-color: #66afe9;
  	outline: 0;
  	-webkit-box-shadow: inset 0 1px 1px rgba(0,0,0,.075), 0 0 8px rgba(102,175,233,.6);
  	box-shadow: inset 0 1px 1px rgba(0,0,0,.075), 0 0 8px rgba(102,175,233,.6)
  }
  .medium[disabled], .medium[readonly], fieldset[disabled] .medium {
  	cursor: not-allowed;
  	background-color: #eee
  }
  textarea.medium {
  	height: auto
  }
  .button {
  	display: inline-block;
  	margin-bottom: 0;
  	font-weight: normal;
  	text-align: center;
  	vertical-align: middle;
  	cursor: pointer;
  	background-image: none;
  	border: 1px solid transparent;
  	white-space: nowrap;
  	padding: 12px 18px;
  	font-size: 14px;
  	line-height: 1.428571429;
  	border-radius: 4px;
  	-webkit-user-select: none;
  	-moz-user-select: none;
  	-ms-user-select: none;
  	-o-user-select: none;
  	user-select: none;
  	color: #fff;
  }
  .button:focus {
  	outline: thin dotted #333;
  	outline: 5px auto -webkit-focus-ring-color;
  	outline-offset: -2px;
  }
  .gform_button {
  	background-image: -webkit-gradient(linear, left 0, left 100%, from(#428bca), to(#3071a9));
  	background-image: -webkit-linear-gradient(top, #428bca, 0, #3071a9, 100%);
  	background-image: -moz-linear-gradient(top, #428bca 0, #3071a9 100%);
  	background-image: linear-gradient(to bottom, #428bca 0, #3071a9 100%);
  	background-repeat: repeat-x;
  	border-color: #2d6ca2;
  filter:progid:DXImageTransform.Microsoft.gradient(startColorstr='#ff428bca', endColorstr='#ff3071a9', GradientType=0)
  }
  a.button, a.button:link, a.button:visited, a.button:active, a.button:hover {
  	color: #fff;
  }
  .gform_button:hover {
  	background-image: -webkit-gradient(linear, left 0, left 100%, from(#3071a9), to(#3071a9));
  	background-image: -webkit-linear-gradient(top, #3071a9, 0, #3071a9, 100%);
  	background-image: -moz-linear-gradient(top, #3071a9 0, #3071a9 100%);
  	background-image: linear-gradient(to bottom, #3071a9 0, #3071a9 100%);
  	background-repeat: repeat-x;
  	border-color: #2d6ca2;
  filter:progid:DXImageTransform.Microsoft.gradient(startColorstr='#ff3071a9', endColorstr='#ff3071a9', GradientType=0);
  	background-color: #3071a9;
  	border-color: #2d6ca2;
  	color: #fff;
  }
---
