---
title: "You may use the following Python script to convert Fahrenheit to Celsius."
description: "Self-contained Convert Fahrenheit Celsius Python code snippet synced from GitHub Gist."
language: "Python"
rouge_lang: "python"
category: "GitHub Gist"
filename: "convert-fahrenheit-celsius-python.py"
tags: ["python"]
gist_id: "a756b310926ab083d95ec1d7f11fab2e"
gist_url: "https://gist.github.com/brandonhimpfen/a756b310926ab083d95ec1d7f11fab2e"
updated: 2026-05-13
synced_from_gist: true
code: |2
  # Get temperature in Fahrenheit from user
  fahrenheit = float(input("Enter temperature in Fahrenheit: "))

  # Convert Fahrenheit to Celsius
  celsius = round((fahrenheit - 32) * 5/9, 1)

  # Print the result
  print("Temperature in Celsius: {:.1f}°C".format(celsius))
---
