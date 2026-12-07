---
title: "You may use the following Ruby script to generate a random secure password. The random secure password may include lowercase letters, uppercase letters, numbers and special characters. By default the length of the password is 15 characters. You may change the length of the password on line 7."
description: "Self-contained Generate Random Secure Password Ruby code snippet synced from GitHub Gist."
language: "Ruby"
rouge_lang: "ruby"
category: "GitHub Gist"
filename: "generate-random-secure-password-ruby.rb"
tags: ["ruby"]
gist_id: "5d7eab0e91acdd25814e1242bd398380"
gist_url: "https://gist.github.com/brandonhimpfen/5d7eab0e91acdd25814e1242bd398380"
updated: 2026-05-13
synced_from_gist: true
code: |2
  # Define an array of characters to use in the password
  characters = [('a'..'z'), ('A'..'Z'), (0..9)].map(&:to_a).flatten + ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '-', '_', '=', '+', '[', ']', '{', '}', '|', '\\', ';', ':', ',', '.', '<', '>', '/', '?']

  # Define the desired length of the password
  length = 15

  # Generate a random password using the defined characters and length
  password = (0..length).map { characters.sample }.join

  puts "#{password}"
---
