---
title: "Ruby script to convert a dog's age to human years."
description: "Self-contained Convert Dogs Age Human Years Ruby code snippet synced from GitHub Gist."
language: "Ruby"
rouge_lang: "ruby"
category: "GitHub Gist"
filename: "convert-dogs-age-human-years-ruby.rb"
tags: ["ruby"]
gist_id: "7aaa8fb8b7c560a5f4a154a3338c731c"
gist_url: "https://gist.github.com/brandonhimpfen/7aaa8fb8b7c560a5f4a154a3338c731c"
updated: 2026-05-13
synced_from_gist: true
code: |2
  dog_age = 6 # replace with the actual age of your dog
  human_age = 0

  if dog_age == 1
    human_age = 15
  elsif dog_age == 2
    human_age = 24
  else
    human_age = 24 + (dog_age - 2) * 4.5
  end

  puts "A #{dog_age}-year-old dog is #{human_age} years old in human years."
---

## Notes

* If the dog's age is 1, the script sets the human age to 15.
* If the dog's age is 2, the script sets the human age to 24.
* If the dog's age is greater than 2, the script uses the formula human_age = 24 + (dog_age - 2) * 5 to calculate the dog's age in human years.
