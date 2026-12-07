---
title: "You may use the following Python script to convert Celsius to Fahrenheit."
description: "Self-contained Convert Celsius Fahrenheit Python code snippet synced from GitHub Gist."
language: "Python"
rouge_lang: "python"
category: "GitHub Gist"
filename: "convert-celsius-fahrenheit-python.py"
tags: ["python"]
gist_id: "48ffcfe7b91c35da6d2fc236b3e73924"
gist_url: "https://gist.github.com/brandonhimpfen/48ffcfe7b91c35da6d2fc236b3e73924"
updated: 2026-05-13
synced_from_gist: true
code: |2
  # Get temperature in Celsius from user
  celsius = float(input("Enter temperature in Celsius: "))

  # Convert Celsius to Fahrenheit
  fahrenheit = round((celsius * 9/5) + 32, 1)

  # Print the result
  print("Temperature in Fahrenheit: {:.1f}°F".format(fahrenheit))
---
