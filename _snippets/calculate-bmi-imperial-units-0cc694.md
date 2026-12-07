---
title: "The following are two Python scripts that use height and weight to calculate Body Mass Index (BMI)."
description: "Self-contained Calculate Bmi Imperial Units code snippet synced from GitHub Gist."
language: "Python"
rouge_lang: "python"
category: "GitHub Gist"
filename: "calculate-bmi-imperial-units.py"
tags: ["python"]
gist_id: "0cc6948812590e173a9e977665916228"
gist_url: "https://gist.github.com/brandonhimpfen/0cc6948812590e173a9e977665916228"
updated: 2026-05-13
synced_from_gist: true
code: |2
  # BMI Calculator (imperial units)

  # Get input values from the user
  height_in = float(input("Enter your height in inches: "))
  weight_lbs = float(input("Enter your weight in pounds: "))

  # Convert height to meters
  height_m = height_in * 0.0254

  # Convert weight to kilograms
  weight_kg = weight_lbs / 2.205

  # Calculate the BMI
  bmi = weight_kg / (height_m ** 2)

  # Display the BMI value
  print("Your BMI is:", round(bmi, 2))
---
